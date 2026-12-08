import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const updateKlbhSchema = z.object({
  clientName: z.string().trim().min(2).max(180).optional(),
  category: z.string().trim().min(2).max(120).optional(),
  assignedAdvocate: z.string().trim().min(2).max(180).optional(),
  stage: z.enum(["PENDAFTARAN", "MEDIASI", "LITIGASI", "SELESAI"]).optional(),
  urgency: z.enum(["TINGGI", "NORMAL"]).optional(),
  chronology: z.string().trim().max(5000).optional().nullable(),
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
  const caseId = Number(id);
  if (!Number.isInteger(caseId) || caseId <= 0) {
    return NextResponse.json(
      { success: false, error: "ID perkara tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateKlbhSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.klbhCase.findUnique({ where: { id: caseId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Perkara KLBH tidak ditemukan." },
        { status: 404 }
      );
    }

    const updated = await prisma.klbhCase.update({
      where: { id: caseId },
      data: {
        ...(parsed.data.clientName !== undefined && {
          clientName: parsed.data.clientName,
        }),
        ...(parsed.data.category !== undefined && {
          category: parsed.data.category,
        }),
        ...(parsed.data.assignedAdvocate !== undefined && {
          assignedAdvocate: parsed.data.assignedAdvocate,
        }),
        ...(parsed.data.stage !== undefined && { stage: parsed.data.stage }),
        ...(parsed.data.urgency !== undefined && {
          urgency: parsed.data.urgency,
        }),
        ...(parsed.data.chronology !== undefined && {
          chronology: parsed.data.chronology || null,
        }),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "UPDATE_KLBH_CASE",
        entity: "KlbhCase",
        entityId: String(updated.id),
        meta: {
          caseNumber: updated.caseNumber,
          stage: updated.stage,
          assignedAdvocate: updated.assignedAdvocate,
        },
      },
    });

    revalidatePath("/admin");
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Failed to update KLBH case:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui perkara KLBH." },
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
  const caseId = Number(id);
  if (!Number.isInteger(caseId) || caseId <= 0) {
    return NextResponse.json(
      { success: false, error: "ID perkara tidak valid." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.klbhCase.findUnique({ where: { id: caseId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Perkara KLBH tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.klbhCase.delete({ where: { id: caseId } });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "DELETE_KLBH_CASE",
        entity: "KlbhCase",
        entityId: String(caseId),
        meta: { caseNumber: existing.caseNumber, clientName: existing.clientName },
      },
    });

    revalidatePath("/admin");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete KLBH case:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menghapus perkara KLBH." },
      { status: 500 }
    );
  }
}
