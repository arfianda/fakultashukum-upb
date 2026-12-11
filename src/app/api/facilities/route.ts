import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const facilitySchema = z.object({
  name: z.string().trim().min(2, "Nama fasilitas minimal 2 karakter").max(200),
  category: z.string().trim().min(1).max(100).optional().default("Umum"),
  description: z.string().trim().min(5, "Deskripsi wajib diisi"),
  imageUrl: z.string().trim().optional().nullable().default(""),
  location: z.string().trim().optional().nullable(),
  capacity: z.string().trim().optional().nullable(),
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
    const items = await prisma.facility.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ success: true, data: items });
  }

  try {
    const items = await prisma.facility.findMany({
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
    const parsed = facilitySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data fasilitas tidak valid.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const item = await prisma.facility.create({
      data: {
        name: d.name,
        category: d.category,
        description: d.description,
        imageUrl: d.imageUrl?.trim() || null,
        location: d.location || null,
        capacity: d.capacity || null,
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
        action: "CREATE_FACILITY",
        entity: "Facility",
        entityId: item.id,
        meta: { name: item.name, category: item.category },
      },
    });

    revalidatePath("/fasilitas");

    return NextResponse.json({ success: true, data: item });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
