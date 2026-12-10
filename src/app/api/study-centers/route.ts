import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const studyCenterSchema = z.object({
  name: z.string().trim().min(2, "Nama pusat studi minimal 2 karakter").max(200),
  type: z.enum(["KLINIK", "PUSAT_STUDI"]).default("PUSAT_STUDI"),
  description: z.string().trim().min(5, "Deskripsi wajib diisi"),
  imageUrl: z.string().trim().min(1, "Foto kegiatan wajib diisi"),
  focusAreas: z.string().trim().optional().default(""),
  coordinator: z.string().trim().optional().nullable(),
  ctaLabel: z.string().trim().optional().nullable(),
  ctaLink: z.string().trim().optional().nullable(),
  order: z.union([z.number(), z.string()]).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("all") === "true";

  if (includeAll) {
    const authResult = await authorizePermission("content:read");
    if (!authResult.authorized) {
      return authResult.response;
    }
    const items = await prisma.studyCenter.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ success: true, data: items });
  }

  try {
    const items = await prisma.studyCenter.findMany({
      where: { isPublished: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ success: true, data: items });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authResult = await authorizePermission("content:write");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const body = await request.json();
    const parsed = studyCenterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message || "Data pusat studi tidak valid.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const item = await prisma.studyCenter.create({
      data: {
        name: d.name,
        type: d.type,
        description: d.description,
        imageUrl: d.imageUrl,
        focusAreas: d.focusAreas,
        coordinator: d.coordinator || null,
        ctaLabel: d.ctaLabel || null,
        ctaLink: d.ctaLink || null,
        order:
          typeof d.order === "number"
            ? d.order
            : parseInt(String(d.order), 10) || 0,
        isPublished: d.isPublished,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "CREATE_STUDY_CENTER",
        entity: "StudyCenter",
        entityId: item.id,
        meta: { name: item.name, type: item.type },
      },
    });

    revalidatePath("/pusat-studi");

    return NextResponse.json({ success: true, data: item });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
