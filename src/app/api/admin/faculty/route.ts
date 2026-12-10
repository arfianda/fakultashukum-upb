import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { initialFaculty } from "@/data/initialData";
import { authorizePermission } from "@/lib/rbac";

const createFacultySchema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi"),
  titles: z.string().trim().optional().default(""),
  nip: z.string().trim().optional().default(""),
  nidn: z.string().trim().optional().nullable(),
  functionalRank: z.string().trim().optional().nullable(),
  employmentType: z.string().trim().optional().default("DOSEN_TETAP"),
  academicNote: z.string().trim().optional().nullable(),
  specialization: z.string().trim().min(2, "Spesialisasi wajib diisi"),
  bioQuote: z.string().trim().optional().default(""),
  profileImage: z.string().trim().optional(),
  researchLink: z.string().trim().optional().nullable(),
  category: z.enum(["STRUKTURAL", "DOSEN", "STAF"]).optional().default("DOSEN"),
  displayOrder: z.union([z.number(), z.string()]).optional().default(0),
});

export async function GET() {
  const authResult = await authorizePermission("content:read");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const faculty = await prisma.faculty.findMany({
      orderBy: { displayOrder: "asc" },
    });
    return NextResponse.json({ success: true, data: faculty });
  } catch {
    return NextResponse.json({
      success: true,
      data: initialFaculty,
      isFallback: true,
    });
  }
}

export async function POST(request: Request) {
  const authResult = await authorizePermission("faculty:manage");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const body = await request.json();
    const parsed = createFacultySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message ||
            "Nama, NIP, dan spesialisasi keilmuan wajib diisi.",
        },
        { status: 400 }
      );
    }

    const {
      name,
      titles,
      nip,
      nidn,
      functionalRank,
      employmentType,
      academicNote,
      specialization,
      bioQuote,
      profileImage,
      researchLink,
      category,
      displayOrder,
    } = parsed.data;

    const resolvedNip =
      nip && nip !== "-" && !nip.startsWith("FHUPB-")
        ? nip
        : null;

    const f = await prisma.faculty.create({
      data: {
        name,
        titles,
        nip: resolvedNip,
        nidn: nidn || null,
        functionalRank: functionalRank || null,
        employmentType: employmentType || "DOSEN_TETAP",
        academicNote: academicNote || null,
        specialization,
        bioQuote,
        profileImage: profileImage || null,
        researchLink: researchLink || null,
        category,
        displayOrder:
          typeof displayOrder === "number"
            ? displayOrder
            : parseInt(String(displayOrder), 10) || 0,
        isActive: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "CREATE_FACULTY",
        entity: "Faculty",
        entityId: String(f.id),
        meta: { name: f.name, category: f.category },
      },
    });

    revalidatePath("/");
    revalidatePath("/dosen");

    return NextResponse.json({ success: true, data: f });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
