import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const updateStudyCenterSchema = z.object({
  name: z.string().trim().min(2).max(200).optional(),
  type: z.enum(["KLINIK", "PUSAT_STUDI"]).optional(),
  description: z.string().trim().min(5).optional(),
  imageUrl: z.string().trim().min(1).optional(),
  focusAreas: z.string().trim().optional(),
  coordinator: z.string().trim().optional().nullable(),
  ctaLabel: z.string().trim().optional().nullable(),
  ctaLink: z.string().trim().optional().nullable(),
  order: z.union([z.number(), z.string()]).optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await authorizePermission("content:write");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json(
      { success: false, error: "ID pusat studi tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateStudyCenterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message || "Data pembaruan tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.studyCenter.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Pusat studi tidak ditemukan." },
        { status: 404 }
      );
    }

    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.name !== undefined) data.name = d.name;
    if (d.type !== undefined) data.type = d.type;
    if (d.description !== undefined) data.description = d.description;
    if (d.imageUrl !== undefined) data.imageUrl = d.imageUrl;
    if (d.focusAreas !== undefined) data.focusAreas = d.focusAreas;
    if (d.coordinator !== undefined) data.coordinator = d.coordinator || null;
    if (d.ctaLabel !== undefined) data.ctaLabel = d.ctaLabel || null;
    if (d.ctaLink !== undefined) data.ctaLink = d.ctaLink || null;
    if (d.order !== undefined) {
      data.order =
        typeof d.order === "number"
          ? d.order
          : parseInt(String(d.order), 10) || 0;
    }
    if (d.isPublished !== undefined) data.isPublished = d.isPublished;

    const updated = await prisma.studyCenter.update({
      where: { id },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "UPDATE_STUDY_CENTER",
        entity: "StudyCenter",
        entityId: updated.id,
        meta: { name: updated.name, isPublished: updated.isPublished },
      },
    });

    revalidatePath("/pusat-studi");

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await authorizePermission("content:write");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json(
      { success: false, error: "ID pusat studi tidak valid." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.studyCenter.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Pusat studi tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.studyCenter.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "DELETE_STUDY_CENTER",
        entity: "StudyCenter",
        entityId: id,
        meta: { name: existing.name },
      },
    });

    revalidatePath("/pusat-studi");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
