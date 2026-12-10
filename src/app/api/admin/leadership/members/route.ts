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

const createMemberSchema = z.object({
  periodId: z.string().trim().min(1, "Periode wajib dipilih"),
  facultyId: z.coerce.number().int().positive().optional().nullable(),
  roleTitle: z.string().trim().min(2, "Jabatan wajib diisi"),
  displayOrder: z.coerce.number().int().min(1).optional().default(1),
  customName: z.string().trim().optional().nullable(),
  customNip: z.string().trim().optional().nullable(),
  customPhotoUrl: z.string().trim().optional().nullable(),
});

export async function POST(request: Request) {
  const authResult = await authorizePermission("faculty:manage");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const body = await request.json();
    const parsed = createMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data pejabat tidak valid.",
        },
        { status: 400 }
      );
    }

    const {
      periodId,
      facultyId,
      roleTitle,
      displayOrder,
      customName,
      customNip,
      customPhotoUrl,
    } = parsed.data;

    if (!facultyId && !customName) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Pilih dosen dari Dewan Dosen atau isi nama pejabat secara manual.",
        },
        { status: 400 }
      );
    }

    await prisma.leadershipMember.create({
      data: {
        periodId,
        facultyId: facultyId ?? null,
        roleTitle,
        displayOrder,
        customName: customName || null,
        customNip: customNip || null,
        customPhotoUrl: customPhotoUrl || null,
      },
    });

    await syncFacultyFromActiveLeadership();

    const updatedPeriod = await prisma.leadershipPeriod.findUnique({
      where: { id: periodId },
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
            : "Gagal menambahkan pejabat struktural.",
      },
      { status: 500 }
    );
  }
}
