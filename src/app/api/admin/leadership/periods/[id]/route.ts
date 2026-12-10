import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";
import {
  leadershipPeriodInclude,
  mapLeadershipPeriod,
} from "@/lib/leadershipService";
import { syncFacultyFromActiveLeadership } from "@/lib/leadershipSync";

const updatePeriodSchema = z.object({
  label: z.string().trim().min(2, "Label periode minimal 2 karakter").optional(),
  startDate: z.string().trim().optional().nullable(),
  endDate: z.string().trim().optional().nullable(),
  isCurrent: z.boolean().optional(),
  description: z.string().trim().optional().nullable(),
  displayOrder: z.coerce.number().int().optional(),
});

function parseOptionalDate(val?: string | null): Date | null {
  if (!val) return null;
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await authorizePermission("faculty:manage");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json(
      { success: false, error: "ID periode tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updatePeriodSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data periode tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.leadershipPeriod.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Periode kepemimpinan tidak ditemukan." },
        { status: 404 }
      );
    }

    const { label, startDate, endDate, isCurrent, description, displayOrder } =
      parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (isCurrent === true) {
        await tx.leadershipPeriod.updateMany({
          where: { id: { not: id }, isCurrent: true },
          data: { isCurrent: false },
        });
      }

      return tx.leadershipPeriod.update({
        where: { id },
        data: {
          ...(label !== undefined ? { label } : {}),
          ...(startDate !== undefined
            ? { startDate: parseOptionalDate(startDate) }
            : {}),
          ...(endDate !== undefined
            ? { endDate: parseOptionalDate(endDate) }
            : {}),
          ...(isCurrent !== undefined ? { isCurrent } : {}),
          ...(description !== undefined
            ? { description: description || null }
            : {}),
          ...(displayOrder !== undefined ? { displayOrder } : {}),
        },
        include: leadershipPeriodInclude,
      });
    });

    await syncFacultyFromActiveLeadership();

    revalidatePath("/");
    revalidatePath("/dosen");
    revalidatePath("/tentang");
    revalidatePath("/tentang/sejarah-kepemimpinan");
    revalidatePath("/admin");

    return NextResponse.json({
      success: true,
      data: mapLeadershipPeriod(updated),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memperbarui periode kepemimpinan.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await authorizePermission("faculty:manage");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json(
      { success: false, error: "ID periode tidak valid." },
      { status: 400 }
    );
  }

  try {
    await prisma.leadershipPeriod.delete({ where: { id } });

    await syncFacultyFromActiveLeadership();

    revalidatePath("/");
    revalidatePath("/dosen");
    revalidatePath("/tentang");
    revalidatePath("/tentang/sejarah-kepemimpinan");
    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal menghapus periode kepemimpinan.",
      },
      { status: 500 }
    );
  }
}
