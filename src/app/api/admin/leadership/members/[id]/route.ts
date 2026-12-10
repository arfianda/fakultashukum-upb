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

const updateMemberSchema = z.object({
  facultyId: z.coerce.number().int().positive().optional().nullable(),
  roleTitle: z.string().trim().min(2, "Jabatan minimal 2 karakter").optional(),
  displayOrder: z.coerce.number().int().min(1).optional(),
  customName: z.string().trim().optional().nullable(),
  customNip: z.string().trim().optional().nullable(),
  customPhotoUrl: z.string().trim().optional().nullable(),
});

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
      { success: false, error: "ID pejabat tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data pejabat tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.leadershipMember.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Data pejabat tidak ditemukan." },
        { status: 404 }
      );
    }

    const {
      facultyId,
      roleTitle,
      displayOrder,
      customName,
      customNip,
      customPhotoUrl,
    } = parsed.data;

    const nextFacultyId =
      facultyId !== undefined ? facultyId : existing.facultyId;
    const nextCustomName =
      customName !== undefined ? customName || null : existing.customName;

    if (!nextFacultyId && !nextCustomName) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Pejabat harus terhubung ke Dewan Dosen atau memiliki nama manual.",
        },
        { status: 400 }
      );
    }

    await prisma.leadershipMember.update({
      where: { id },
      data: {
        ...(facultyId !== undefined ? { facultyId } : {}),
        ...(roleTitle !== undefined ? { roleTitle } : {}),
        ...(displayOrder !== undefined ? { displayOrder } : {}),
        ...(customName !== undefined ? { customName: customName || null } : {}),
        ...(customNip !== undefined ? { customNip: customNip || null } : {}),
        ...(customPhotoUrl !== undefined
          ? { customPhotoUrl: customPhotoUrl || null }
          : {}),
      },
    });

    await syncFacultyFromActiveLeadership();

    const updatedPeriod = await prisma.leadershipPeriod.findUnique({
      where: { id: existing.periodId },
      include: leadershipPeriodInclude,
    });

    revalidatePath("/");
    revalidatePath("/dosen");
    revalidatePath("/tentang");
    revalidatePath("/tentang/sejarah-kepemimpinan");
    revalidatePath("/admin");

    return NextResponse.json({
      success: true,
      data: updatedPeriod ? mapLeadershipPeriod(updatedPeriod) : null,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memperbarui pejabat struktural.",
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
      { success: false, error: "ID pejabat tidak valid." },
      { status: 400 }
    );
  }

  try {
    const deleted = await prisma.leadershipMember.delete({ where: { id } });

    await syncFacultyFromActiveLeadership();

    const updatedPeriod = await prisma.leadershipPeriod.findUnique({
      where: { id: deleted.periodId },
      include: leadershipPeriodInclude,
    });

    revalidatePath("/");
    revalidatePath("/dosen");
    revalidatePath("/tentang");
    revalidatePath("/tentang/sejarah-kepemimpinan");
    revalidatePath("/admin");

    return NextResponse.json({
      success: true,
      data: updatedPeriod ? mapLeadershipPeriod(updatedPeriod) : null,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal menghapus pejabat struktural.",
      },
      { status: 500 }
    );
  }
}
