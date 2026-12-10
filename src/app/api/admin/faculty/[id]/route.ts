import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const updateFacultySchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").optional(),
  titles: z.string().trim().optional(),
  nip: z.string().trim().optional().nullable(),
  nidn: z.string().trim().optional().nullable(),
  functionalRank: z.string().trim().optional().nullable(),
  employmentType: z.string().trim().optional().nullable(),
  academicNote: z.string().trim().optional().nullable(),
  specialization: z.string().trim().min(2, "Spesialisasi minimal 2 karakter").optional(),
  bioQuote: z.string().trim().optional(),
  profileImage: z.string().trim().optional().nullable(),
  researchLink: z.string().trim().optional().nullable(),
  category: z.enum(["STRUKTURAL", "DOSEN", "STAF"]).optional(),
  displayOrder: z.union([z.number(), z.string()]).optional(),
  isActive: z.boolean().optional(),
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
  const facultyId = Number(id);
  if (!Number.isInteger(facultyId) || facultyId <= 0) {
    return NextResponse.json(
      { success: false, error: "ID dosen/struktural tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateFacultySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.faculty.findUnique({ where: { id: facultyId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Data dosen tidak ditemukan." },
        { status: 404 }
      );
    }

    const data: {
      name?: string;
      titles?: string;
      nip?: string | null;
      nidn?: string | null;
      functionalRank?: string | null;
      employmentType?: string | null;
      academicNote?: string | null;
      specialization?: string;
      bioQuote?: string;
      profileImage?: string | null;
      researchLink?: string | null;
      category?: "STRUKTURAL" | "DOSEN" | "STAF";
      displayOrder?: number;
      isActive?: boolean;
    } = {};

    if (parsed.data.name !== undefined) data.name = parsed.data.name;
    if (parsed.data.titles !== undefined) data.titles = parsed.data.titles;
    if (parsed.data.nip !== undefined) data.nip = parsed.data.nip || null;
    if (parsed.data.nidn !== undefined) data.nidn = parsed.data.nidn || null;
    if (parsed.data.functionalRank !== undefined) {
      data.functionalRank = parsed.data.functionalRank || null;
    }
    if (parsed.data.employmentType !== undefined) {
      data.employmentType = parsed.data.employmentType || "DOSEN_TETAP";
    }
    if (parsed.data.academicNote !== undefined) {
      data.academicNote = parsed.data.academicNote || null;
    }
    if (parsed.data.specialization !== undefined) {
      data.specialization = parsed.data.specialization;
    }
    if (parsed.data.bioQuote !== undefined) data.bioQuote = parsed.data.bioQuote;
    if (parsed.data.profileImage !== undefined) {
      data.profileImage = parsed.data.profileImage || null;
    }
    if (parsed.data.researchLink !== undefined) {
      data.researchLink = parsed.data.researchLink || null;
    }
    if (parsed.data.category !== undefined) data.category = parsed.data.category;
    if (parsed.data.displayOrder !== undefined) {
      data.displayOrder =
        typeof parsed.data.displayOrder === "number"
          ? parsed.data.displayOrder
          : parseInt(String(parsed.data.displayOrder), 10) || 0;
    }
    if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;

    const updated = await prisma.faculty.update({
      where: { id: facultyId },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "UPDATE_FACULTY",
        entity: "Faculty",
        entityId: String(updated.id),
        meta: { name: updated.name, isActive: updated.isActive },
      },
    });

    revalidatePath("/");
    revalidatePath("/dosen");

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal memperbarui data.";
    if (msg.includes("Unique constraint")) {
      return NextResponse.json(
        { success: false, error: "NIP/NIDN tersebut sudah digunakan oleh dosen lain." },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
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
  const facultyId = Number(id);
  if (!Number.isInteger(facultyId) || facultyId <= 0) {
    return NextResponse.json(
      { success: false, error: "ID dosen/struktural tidak valid." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.faculty.findUnique({ where: { id: facultyId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Data dosen tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.faculty.delete({ where: { id: facultyId } });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "DELETE_FACULTY",
        entity: "Faculty",
        entityId: String(facultyId),
        meta: { name: existing.name },
      },
    });

    revalidatePath("/");
    revalidatePath("/dosen");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
