import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const updateMissionSchema = z.object({
  code: z.string().trim().min(1).optional(),
  title: z.string().trim().min(2).optional(),
  description: z.string().trim().min(2).optional(),
  displayOrder: z.coerce.number().int().min(1).optional(),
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
      { success: false, error: "ID misi tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateMissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data misi tidak valid.",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.facultyMission.update({
      where: { id },
      data: parsed.data,
    });

    revalidatePath("/tentang");
    revalidatePath("/admin");

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memperbarui misi.",
      },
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
      { success: false, error: "ID misi tidak valid." },
      { status: 400 }
    );
  }

  try {
    await prisma.facultyMission.delete({ where: { id } });

    revalidatePath("/tentang");
    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal menghapus misi.",
      },
      { status: 500 }
    );
  }
}
