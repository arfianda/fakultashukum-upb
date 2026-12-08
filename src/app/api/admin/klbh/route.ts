import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const createKlbhSchema = z.object({
  caseNumber: z.string().trim().max(64).optional(),
  clientName: z.string().trim().min(2, "Nama pemohon/klien wajib diisi").max(180),
  category: z.string().trim().min(2, "Klasifikasi perkara wajib dipilih").max(120),
  assignedAdvocate: z.string().trim().min(2, "Advokat pembimbing wajib diisi").max(180),
  stage: z
    .enum(["PENDAFTARAN", "MEDIASI", "LITIGASI", "SELESAI"])
    .optional()
    .default("PENDAFTARAN"),
  urgency: z.enum(["TINGGI", "NORMAL"]).optional().default("NORMAL"),
  chronology: z.string().trim().max(5000).optional().nullable(),
  filingDate: z.string().optional(),
});

function generateCaseNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const romanMonths = [
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
    "XII",
  ];
  const monthRoman = romanMonths[now.getMonth()] || "I";
  const seq = String(Math.floor(100 + Math.random() * 900));
  return `BKBH/${year}/${monthRoman}/${seq}`;
}

export async function GET() {
  const authResult = await authorizePermission("content:read");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const cases = await prisma.klbhCase.findMany({
      orderBy: [{ filingDate: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ success: true, data: cases });
  } catch (error) {
    console.error("Failed to fetch KLBH cases:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar perkara KLBH." },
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
    const parsed = createKlbhSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data perkara KLBH tidak valid.",
        },
        { status: 400 }
      );
    }

    const {
      caseNumber,
      clientName,
      category,
      assignedAdvocate,
      stage,
      urgency,
      chronology,
      filingDate,
    } = parsed.data;

    const finalCaseNumber =
      caseNumber && caseNumber.length > 0 ? caseNumber : generateCaseNumber();

    const existingCase = await prisma.klbhCase.findUnique({
      where: { caseNumber: finalCaseNumber },
    });
    if (existingCase) {
      return NextResponse.json(
        {
          success: false,
          error: `Nomor perkara ${finalCaseNumber} sudah terdaftar.`,
        },
        { status: 409 }
      );
    }

    const created = await prisma.klbhCase.create({
      data: {
        caseNumber: finalCaseNumber,
        clientName,
        category,
        assignedAdvocate,
        stage,
        urgency,
        chronology: chronology || null,
        filingDate: filingDate ? new Date(filingDate) : new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "CREATE_KLBH_CASE",
        entity: "KlbhCase",
        entityId: String(created.id),
        meta: {
          caseNumber: created.caseNumber,
          clientName: created.clientName,
          stage: created.stage,
        },
      },
    });

    revalidatePath("/admin");
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create KLBH case:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan perkara KLBH." },
      { status: 500 }
    );
  }
}
