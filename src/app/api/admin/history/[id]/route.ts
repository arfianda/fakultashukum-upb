import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const leaderSchema = z.object({
  role: z.string().trim().min(1, "Jabatan wajib diisi"),
  name: z.string().trim().min(1, "Nama wajib diisi"),
});

const updateHistorySchema = z.object({
  periodLabel: z.string().trim().min(2).optional(),
  phaseBadge: z.string().trim().min(2).optional(),
  title: z.string().trim().min(2).optional(),
  description: z.string().trim().min(2).optional(),
  leaders: z.array(leaderSchema).optional(),
  isCurrent: z.boolean().optional(),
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
      { success: false, error: "ID milestone tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateHistorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message || "Data milestone tidak valid.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (d.isCurrent === true) {
        await tx.historyMilestone.updateMany({
          where: { id: { not: id }, isCurrent: true },
          data: { isCurrent: false },
        });
      }

      return tx.historyMilestone.update({
        where: { id },
        data: {
          ...(d.periodLabel !== undefined ? { periodLabel: d.periodLabel } : {}),
          ...(d.phaseBadge !== undefined ? { phaseBadge: d.phaseBadge } : {}),
          ...(d.title !== undefined ? { title: d.title } : {}),
          ...(d.description !== undefined ? { description: d.description } : {}),
          ...(d.leaders !== undefined
            ? { leaders: d.leaders as unknown as object[] }
            : {}),
          ...(d.isCurrent !== undefined ? { isCurrent: d.isCurrent } : {}),
          ...(d.displayOrder !== undefined
            ? { displayOrder: d.displayOrder }
            : {}),
        },
      });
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
            : "Gagal memperbarui milestone sejarah.",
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
      { success: false, error: "ID milestone tidak valid." },
      { status: 400 }
    );
  }

  try {
    await prisma.historyMilestone.delete({ where: { id } });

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
            : "Gagal menghapus milestone sejarah.",
      },
      { status: 500 }
    );
  }
}
