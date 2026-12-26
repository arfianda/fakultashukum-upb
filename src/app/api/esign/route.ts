import crypto from "crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { PDFDocument } from "pdf-lib";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ALL_ROLES, authorizeRole } from "@/lib/rbac";
import { generateTemplatePdf } from "@/lib/esign-pdf";
import { ESIGN_REQUEST_INCLUDE } from "@/lib/esign-queries";
import {
  generateNextTrackingCode,
  getClientIp,
  saveEsignPdf,
} from "@/lib/esign-storage";
import {
  DOCUMENT_SIGN_MODES,
  DOCUMENT_SIGN_STATUSES,
  SIGNER_ROLE_TARGETS,
  qrPositionSchema,
  validateTemplateData,
  type DocumentSignStatusType,
} from "@/lib/validations/esign";

const MAX_PDF_SIZE = 10 * 1024 * 1024; // 10MB

const DEFAULT_TEMPLATE_TITLES: Record<string, string> = {
  SURAT_AKTIF_KULIAH: "Surat Keterangan Aktif Kuliah",
  SURAT_IZIN_PENELITIAN: "Surat Izin Penelitian",
  SURAT_TUGAS_DOSEN: "Surat Tugas Dosen",
};

export async function GET(request: Request) {
  const authResult = await authorizeRole(...ALL_ROLES);
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { user } = authResult;
  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status")?.trim();
  const search = searchParams.get("search")?.trim();

  const andFilters: Prisma.DocumentSignRequestWhereInput[] = [];

  // Role-based automatic scope filtering
  if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
    // Full visibility across all requests
  } else if (user.role === "DEKAN" || user.role === "WADEK") {
    andFilters.push({
      status: {
        in: ["PENDING_SIGNATURE", "SIGNED"],
      },
    });
  } else {
    // MAHASISWA, DOSEN, and other non-admin roles only see their own submissions
    andFilters.push({
      requesterId: user.id,
    });
  }

  if (
    statusParam &&
    (DOCUMENT_SIGN_STATUSES as readonly string[]).includes(statusParam)
  ) {
    andFilters.push({
      status: statusParam as DocumentSignStatusType,
    });
  }

  if (search) {
    andFilters.push({
      OR: [
        { trackingCode: { contains: search } },
        { title: { contains: search } },
        { documentNumber: { contains: search } },
      ],
    });
  }

  try {
    const items = await prisma.documentSignRequest.findMany({
      where: andFilters.length > 0 ? { AND: andFilters } : undefined,
      orderBy: [{ createdAt: "desc" }],
      include: ESIGN_REQUEST_INCLUDE,
    });

    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("Failed to fetch E-Sign requests:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar pengajuan E-Sign." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authResult = await authorizeRole(...ALL_ROLES);
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { user } = authResult;
  const ip = getClientIp(request);

  try {
    const contentType = request.headers.get("content-type") || "";
    let rawMode = "";
    let rawTitle = "";
    let rawTemplateType = "";
    let rawTemplateData: unknown = null;
    let rawSignerRoleTarget = "DEKAN";
    let rawQrPosition: unknown = undefined;
    let rawKaprodiQrPosition: unknown = undefined;
    let uploadedFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      rawMode = String(formData.get("mode") || "").trim();
      rawTitle = String(formData.get("title") || "").trim();
      rawTemplateType = String(formData.get("templateType") || "").trim();
      rawSignerRoleTarget = String(
        formData.get("signerRoleTarget") || "DEKAN"
      ).trim();

      const templateDataEntry = formData.get("templateData");
      if (typeof templateDataEntry === "string" && templateDataEntry.trim()) {
        try {
          rawTemplateData = JSON.parse(templateDataEntry);
        } catch {
          return NextResponse.json(
            { success: false, error: "Format JSON templateData tidak valid." },
            { status: 400 }
          );
        }
      }

      const qrPosEntry = formData.get("qrPosition");
      if (typeof qrPosEntry === "string" && qrPosEntry.trim()) {
        try {
          rawQrPosition = JSON.parse(qrPosEntry);
        } catch {
          return NextResponse.json(
            { success: false, error: "Format JSON qrPosition tidak valid." },
            { status: 400 }
          );
        }
      }

      const kaprodiQrEntry = formData.get("kaprodiQrPosition");
      if (typeof kaprodiQrEntry === "string" && kaprodiQrEntry.trim()) {
        try {
          rawKaprodiQrPosition = JSON.parse(kaprodiQrEntry);
        } catch {
          return NextResponse.json(
            {
              success: false,
              error: "Format JSON kaprodiQrPosition tidak valid.",
            },
            { status: 400 }
          );
        }
      }

      const fileEntry = formData.get("file");
      if (fileEntry instanceof File) {
        uploadedFile = fileEntry;
      }
    } else {
      const body = (await request.json()) as Record<string, unknown>;
      rawMode = String(body.mode || "").trim();
      rawTitle = String(body.title || "").trim();
      rawTemplateType = String(body.templateType || "").trim();
      rawTemplateData = body.templateData ?? null;
      rawSignerRoleTarget = String(body.signerRoleTarget || "DEKAN").trim();
      rawQrPosition = body.qrPosition;
      rawKaprodiQrPosition = body.kaprodiQrPosition;
    }

    if (!(DOCUMENT_SIGN_MODES as readonly string[]).includes(rawMode)) {
      return NextResponse.json(
        {
          success: false,
          error: "Mode pengajuan harus UPLOAD_PDF atau TEMPLATE_GENERATE.",
        },
        { status: 400 }
      );
    }

    if (
      !(SIGNER_ROLE_TARGETS as readonly string[]).includes(rawSignerRoleTarget)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Target penandatangan harus DEKAN, KAPRODI, atau DEKAN_AND_KAPRODI.",
        },
        { status: 400 }
      );
    }

    const parsedQrPosition = qrPositionSchema.safeParse(rawQrPosition ?? {});
    if (!parsedQrPosition.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsedQrPosition.error.issues[0]?.message ||
            "Koordinat qrPosition tidak valid.",
        },
        { status: 400 }
      );
    }

    const signerRoleTarget = rawSignerRoleTarget as
      | "DEKAN"
      | "KAPRODI"
      | "DEKAN_AND_KAPRODI";

    const parsedKaprodiQrPosition =
      signerRoleTarget === "DEKAN_AND_KAPRODI"
        ? qrPositionSchema.safeParse(
            rawKaprodiQrPosition ?? { page: 1, x: 56, y: 80 }
          )
        : null;

    if (parsedKaprodiQrPosition && !parsedKaprodiQrPosition.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsedKaprodiQrPosition.error.issues[0]?.message ||
            "Koordinat kaprodiQrPosition tidak valid.",
        },
        { status: 400 }
      );
    }

    const mode = rawMode as "UPLOAD_PDF" | "TEMPLATE_GENERATE";
    const trackingCode = await generateNextTrackingCode();
    const verificationToken = crypto.randomUUID();

    let finalTitle = rawTitle;
    let finalTemplateType: string | null = null;
    let finalTemplateData: Prisma.InputJsonValue | undefined = undefined;
    let originalFileUrl: string | null = null;

    if (mode === "UPLOAD_PDF") {
      if (!uploadedFile || uploadedFile.size === 0) {
        return NextResponse.json(
          {
            success: false,
            error: "File PDF wajib diunggah untuk mode UPLOAD_PDF.",
          },
          { status: 400 }
        );
      }

      if (uploadedFile.size > MAX_PDF_SIZE) {
        return NextResponse.json(
          {
            success: false,
            error: "Ukuran file PDF maksimal 10 MB.",
          },
          { status: 400 }
        );
      }

      const isPdfMimeOrExt =
        uploadedFile.type === "application/pdf" ||
        uploadedFile.name.toLowerCase().endsWith(".pdf");
      if (!isPdfMimeOrExt) {
        return NextResponse.json(
          {
            success: false,
            error: "Dokumen harus berformat PDF (.pdf).",
          },
          { status: 400 }
        );
      }

      const fileBuffer = Buffer.from(await uploadedFile.arrayBuffer());
      if (fileBuffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return NextResponse.json(
          {
            success: false,
            error: "Berkas yang diunggah bukan file PDF yang valid.",
          },
          { status: 400 }
        );
      }

      try {
        await PDFDocument.load(fileBuffer, { ignoreEncryption: false });
      } catch {
        return NextResponse.json(
          {
            success: false,
            error:
              "File PDF rusak atau terproteksi kata sandi sehingga tidak dapat diproses E-Sign.",
          },
          { status: 400 }
        );
      }

      if (!finalTitle) {
        finalTitle = uploadedFile.name.replace(/\.pdf$/i, "").trim();
      }
      if (finalTitle.length < 3 || finalTitle.length > 200) {
        return NextResponse.json(
          {
            success: false,
            error: "Judul dokumen harus antara 3 hingga 200 karakter.",
          },
          { status: 400 }
        );
      }

      finalTemplateType = rawTemplateType || "CUSTOM_UPLOAD";
      originalFileUrl = await saveEsignPdf(
        "drafts",
        `${trackingCode}-original.pdf`,
        fileBuffer
      );
    } else {
      const templateValidation = validateTemplateData(
        rawTemplateType,
        rawTemplateData
      );
      if (!templateValidation.success) {
        return NextResponse.json(
          { success: false, error: templateValidation.error },
          { status: 400 }
        );
      }

      finalTemplateType = templateValidation.templateType;
      finalTemplateData = templateValidation.data;

      if (!finalTitle) {
        const defaultPrefix =
          DEFAULT_TEMPLATE_TITLES[finalTemplateType] || "Dokumen Resmi";
        const subjectName =
          templateValidation.data.nama ||
          templateValidation.data.namaDosen ||
          user.name;
        finalTitle = `${defaultPrefix} - ${subjectName}`;
      }
      if (finalTitle.length < 3 || finalTitle.length > 200) {
        return NextResponse.json(
          {
            success: false,
            error: "Judul dokumen harus antara 3 hingga 200 karakter.",
          },
          { status: 400 }
        );
      }

      const draftPdfBuffer = await generateTemplatePdf({
        templateType: finalTemplateType,
        templateData: templateValidation.data,
        documentNumber: null,
        signerRoleTarget,
        trackingCode,
      });

      originalFileUrl = await saveEsignPdf(
        "drafts",
        `${trackingCode}-draft.pdf`,
        draftPdfBuffer
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const doc = await tx.documentSignRequest.create({
        data: {
          trackingCode,
          mode,
          templateType: finalTemplateType,
          templateData: finalTemplateData,
          title: finalTitle,
          status: "SUBMITTED",
          signerRoleTarget,
          requesterId: user.id,
          originalFileUrl,
          verificationToken,
          qrPosition: parsedQrPosition.data,
          ...(parsedKaprodiQrPosition?.success && {
            kaprodiQrPosition: parsedKaprodiQrPosition.data,
          }),
        },
      });

      await tx.documentSignLog.create({
        data: {
          requestId: doc.id,
          actorId: user.id,
          fromStatus: null,
          toStatus: "SUBMITTED",
          action: "SUBMITTED",
          notes:
            mode === "UPLOAD_PDF"
              ? "Pengajuan E-Sign melalui unggah dokumen PDF."
              : `Pengajuan E-Sign melalui templat ${finalTemplateType}.`,
          meta: {
            mode,
            templateType: finalTemplateType,
            signerRoleTarget,
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "ESIGN_SUBMITTED",
          entity: "DocumentSignRequest",
          entityId: doc.id,
          meta: {
            trackingCode: doc.trackingCode,
            mode: doc.mode,
            templateType: doc.templateType,
            signerRoleTarget: doc.signerRoleTarget,
          },
          ip,
        },
      });

      return tx.documentSignRequest.findUniqueOrThrow({
        where: { id: doc.id },
        include: ESIGN_REQUEST_INCLUDE,
      });
    });

    revalidatePath("/admin");

    return NextResponse.json(
      {
        success: true,
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create E-Sign request:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal mengajukan permohonan E-Sign.",
      },
      { status: 500 }
    );
  }
}
