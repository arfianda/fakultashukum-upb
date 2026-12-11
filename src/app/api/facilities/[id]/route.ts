import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const updateFacilitySchema = z.object({
  name: z.string().trim().min(2).max(200).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().min(5).optional(),
  imageUrl: z.string().trim().optional().nullable(),
  location: z.string().trim().optional().nullable(),
  capacity: z.string().trim().optional().nullable(),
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
      { success: false, error: "ID fasilitas tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateFacilitySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.facility.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Fasilitas tidak ditemukan." },
        { status: 404 }
      );
    }

    const d = parsed.data;
    const data: Record<string, unknown> = {};
    if (d.name !== undefined) data.name = d.name;
    if (d.category !== undefined) data.category = d.category;
    if (d.description !== undefined) data.description = d.description;
    if (d.imageUrl !== undefined) data.imageUrl = d.imageUrl?.trim() || null;
    if (d.location !== undefined) data.location = d.location || null;
    if (d.capacity !== undefined) data.capacity = d.capacity || null;
    if (d.order !== undefined) {
      data.order =
        typeof d.order === "number"
          ? d.order
          : parseInt(String(d.order), 10) || 0;
    }
    if (d.isPublished !== undefined) data.isPublished = d.isPublished;

    const updated = await prisma.facility.update({
      where: { id },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "UPDATE_FACILITY",
        entity: "Facility",
        entityId: updated.id,
        meta: { name: updated.name, isPublished: updated.isPublished },
      },
    });

    revalidatePath("/fasilitas");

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
      { success: false, error: "ID fasilitas tidak valid." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.facility.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Fasilitas tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.facility.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "DELETE_FACILITY",
        entity: "Facility",
        entityId: id,
        meta: { name: existing.name },
      },
    });

    revalidatePath("/fasilitas");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
