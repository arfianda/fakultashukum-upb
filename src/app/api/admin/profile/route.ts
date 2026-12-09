import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";
import {
  DEFAULT_FACULTY_PROFILE,
  getAboutPageData,
} from "@/lib/profileService";

const updateProfileSchema = z.object({
  heroEyebrow: z.string().trim().min(2).optional(),
  heroTitle: z.string().trim().min(2).optional(),
  heroSubtitle: z.string().trim().min(2).optional(),
  deanMessageTitle: z.string().trim().min(2).optional(),
  deanMessageBody: z.string().trim().min(2).optional(),
  deanSignatureName: z.string().trim().min(2).optional(),
  deanSignatureRole: z.string().trim().min(2).optional(),
  visionText: z.string().trim().min(2).optional(),
  historyTitle: z.string().trim().min(2).optional(),
  historySubtitle: z.string().trim().min(2).optional(),
  historyIntroBox: z.string().trim().min(2).optional(),
  contactPhone: z.string().trim().optional().nullable(),
  contactWhatsappUrl: z.string().trim().optional().nullable(),
});

export async function GET() {
  const authResult = await authorizePermission("content:read");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const data = await getAboutPageData();
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memuat profil fakultas.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const authResult = await authorizePermission("content:write");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message || "Data profil tidak valid.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.facultyProfile.upsert({
      where: { id: "main" },
      create: {
        ...DEFAULT_FACULTY_PROFILE,
        ...d,
        contactPhone:
          d.contactPhone !== undefined
            ? d.contactPhone || null
            : DEFAULT_FACULTY_PROFILE.contactPhone,
        contactWhatsappUrl:
          d.contactWhatsappUrl !== undefined
            ? d.contactWhatsappUrl || null
            : DEFAULT_FACULTY_PROFILE.contactWhatsappUrl,
      },
      update: {
        ...(d.heroEyebrow !== undefined ? { heroEyebrow: d.heroEyebrow } : {}),
        ...(d.heroTitle !== undefined ? { heroTitle: d.heroTitle } : {}),
        ...(d.heroSubtitle !== undefined ? { heroSubtitle: d.heroSubtitle } : {}),
        ...(d.deanMessageTitle !== undefined
          ? { deanMessageTitle: d.deanMessageTitle }
          : {}),
        ...(d.deanMessageBody !== undefined
          ? { deanMessageBody: d.deanMessageBody }
          : {}),
        ...(d.deanSignatureName !== undefined
          ? { deanSignatureName: d.deanSignatureName }
          : {}),
        ...(d.deanSignatureRole !== undefined
          ? { deanSignatureRole: d.deanSignatureRole }
          : {}),
        ...(d.visionText !== undefined ? { visionText: d.visionText } : {}),
        ...(d.historyTitle !== undefined ? { historyTitle: d.historyTitle } : {}),
        ...(d.historySubtitle !== undefined
          ? { historySubtitle: d.historySubtitle }
          : {}),
        ...(d.historyIntroBox !== undefined
          ? { historyIntroBox: d.historyIntroBox }
          : {}),
        ...(d.contactPhone !== undefined
          ? { contactPhone: d.contactPhone || null }
          : {}),
        ...(d.contactWhatsappUrl !== undefined
          ? { contactWhatsappUrl: d.contactWhatsappUrl || null }
          : {}),
      },
    });

    revalidatePath("/tentang");
    revalidatePath("/admin");

    return NextResponse.json({
      success: true,
      data: {
        ...updated,
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal menyimpan profil fakultas.",
      },
      { status: 500 }
    );
  }
}
