import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const createMissionSchema = z.object({
  code: z.string().trim().min(1, "Kode misi wajib diisi"),
  title: z.string().trim().min(2, "Judul misi wajib diisi"),
  description: z.string().trim().min(2, "Deskripsi misi wajib diisi"),
  displayOrder: z.coerce.number().int().min(1).optional().default(1),
});

export async function GET() {
  const authResult = await authorizePermission("content:read");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const missions = await prisma.facultyMission.findMany({
    orderBy: { displayOrder: "asc" },
  });
  return NextResponse.json({ success: true, data: missions });
}

export async function POST(request: Request) {
  const authResult = await authorizePermission("content:write");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const body = await request.json();
    const parsed = createMissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data misi tidak valid.",
        },
        { status: 400 }
      );
    }

    const created = await prisma.facultyMission.create({
      data: parsed.data,
    });

    revalidatePath("/tentang");
    revalidatePath("/admin");

    return NextResponse.json({ success: true, data: created });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal menambahkan misi.",
      },
      { status: 500 }
    );
  }
}
