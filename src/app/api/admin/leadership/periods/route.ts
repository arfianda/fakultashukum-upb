import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";
import {
  getAllLeadershipPeriods,
  leadershipPeriodInclude,
  mapLeadershipPeriod,
} from "@/lib/leadershipService";
import { syncFacultyFromActiveLeadership } from "@/lib/leadershipSync";

const createPeriodSchema = z.object({
  label: z.string().trim().min(2, "Label periode wajib diisi"),
  startDate: z.string().trim().optional().nullable(),
  endDate: z.string().trim().optional().nullable(),
  isCurrent: z.boolean().optional().default(false),
  description: z.string().trim().optional().nullable(),
  displayOrder: z.coerce.number().int().optional().default(0),
});

function parseOptionalDate(val?: string | null): Date | null {
  if (!val) return null;
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function GET() {
  const authResult = await authorizePermission("content:read");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const periods = await getAllLeadershipPeriods();
    return NextResponse.json({ success: true, data: periods });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat data periode kepemimpinan.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authResult = await authorizePermission("faculty:manage");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const body = await request.json();
    const parsed = createPeriodSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data periode tidak valid.",
        },
        { status: 400 }
      );
    }

    const { label, startDate, endDate, isCurrent, description, displayOrder } =
      parsed.data;

    const created = await prisma.$transaction(async (tx) => {
      if (isCurrent) {
        await tx.leadershipPeriod.updateMany({
          where: { isCurrent: true },
          data: { isCurrent: false },
        });
      }

      return tx.leadershipPeriod.create({
        data: {
          label,
          startDate: parseOptionalDate(startDate),
          endDate: parseOptionalDate(endDate),
          isCurrent,
          description: description || null,
          displayOrder,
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
      data: mapLeadershipPeriod(created),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal menambahkan periode kepemimpinan.",
      },
      { status: 500 }
    );
  }
}
