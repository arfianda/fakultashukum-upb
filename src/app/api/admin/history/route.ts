import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const leaderSchema = z.object({
  role: z.string().trim().min(1, "Jabatan wajib diisi"),
  name: z.string().trim().min(1, "Nama wajib diisi"),
});

const createHistorySchema = z.object({
  periodLabel: z.string().trim().min(2, "Label periode wajib diisi"),
  phaseBadge: z.string().trim().min(2, "Badge fase wajib diisi"),
  title: z.string().trim().min(2, "Judul milestone wajib diisi"),
  description: z.string().trim().min(2, "Deskripsi wajib diisi"),
  leaders: z.array(leaderSchema).optional().default([]),
  isCurrent: z.boolean().optional().default(false),
  displayOrder: z.coerce.number().int().min(1).optional().default(1),
});

export async function GET() {
  const authResult = await authorizePermission("content:read");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const milestones = await prisma.historyMilestone.findMany({
    orderBy: { displayOrder: "asc" },
  });
  return NextResponse.json({ success: true, data: milestones });
}

export async function POST(request: Request) {
  const authResult = await authorizePermission("content:write");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const body = await request.json();
    const parsed = createHistorySchema.safeParse(body);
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

    const {
      periodLabel,
      phaseBadge,
      title,
      description,
      leaders,
      isCurrent,
      displayOrder,
    } = parsed.data;

    const created = await prisma.$transaction(async (tx) => {
      if (isCurrent) {
        await tx.historyMilestone.updateMany({
          where: { isCurrent: true },
          data: { isCurrent: false },
        });
      }

      return tx.historyMilestone.create({
        data: {
          periodLabel,
          phaseBadge,
          title,
          description,
          leaders: leaders as unknown as object[],
          isCurrent,
          displayOrder,
        },
      });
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
            : "Gagal menambahkan milestone sejarah.",
      },
      { status: 500 }
    );
  }
}
