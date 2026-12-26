import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { authorizeRole } from "@/lib/rbac";
import {
  generateTemplatePdf,
  stampElectronicSignature,
} from "@/lib/esign-pdf";
import { ESIGN_REQUEST_INCLUDE } from "@/lib/esign-queries";
import {
  getClientIp,
  readEsignPdfFromUrl,
  resolveVerificationBaseUrl,
  saveEsignPdf,
} from "@/lib/esign-storage";
import {
  qrPositionSchema,
  signRequestSchema,
  type SignerSlotType,
} from "@/lib/validations/esign";

function resolveSignerSlot(
  signerRoleTarget: string,
  requestedSlot: SignerSlotType | undefined,
  userRole: string,
  dekanSignedAt: Date | null,
  kaprodiSignedAt: Date | null
): { ok: true; slot: SignerSlotType } | { ok: false; error: string } {
  if (signerRoleTarget === "DEKAN") {
    if (dekanSignedAt) {
      return { ok: false, error: "Dokumen ini sudah ditandatangani Dekan." };
    }
    return { ok: true, slot: "DEKAN" };
  }

  if (signerRoleTarget === "KAPRODI") {
    if (kaprodiSignedAt) {
      return { ok: false, error: "Dokumen ini sudah ditandatangani Kaprodi." };
    }
    return { ok: true, slot: "KAPRODI" };
  }

  // Dual signature mode: DEKAN_AND_KAPRODI
  if (requestedSlot) {
    if (requestedSlot === "DEKAN" && dekanSignedAt) {
      return { ok: false, error: "Slot tanda tangan Dekan sudah terisi." };
    }
    if (requestedSlot === "KAPRODI" && kaprodiSignedAt) {
      return { ok: false, error: "Slot tanda tangan Kaprodi sudah terisi." };
    }
    return { ok: true, slot: requestedSlot };
  }

  if (userRole === "WADEK") {
    if (!kaprodiSignedAt) return { ok: true, slot: "KAPRODI" };
    return {
      ok: false,
      error:
        "Slot tanda tangan Kaprodi sudah terisi; menunggu tanda tangan Dekan.",
    };
  }

  if (!dekanSignedAt) return { ok: true, slot: "DEKAN" };
  if (!kaprodiSignedAt) return { ok: true, slot: "KAPRODI" };
  return { ok: false, error: "Kedua tanda tangan sudah lengkap." };
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await authorizeRole("DEKAN", "WADEK", "SUPER_ADMIN");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { user } = authResult;
  const { id } = await context.params;
  const ip = getClientIp(request);

  if (!id || !id.trim()) {
    return NextResponse.json(
      { success: false, error: "ID pengajuan tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = signRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message ||
            "Payload penandatanganan tidak valid.",
        },
        { status: 400 }
      );
    }

    const { action, password, notes, qrPosition, signerSlot } = parsed.data;

    const existing = await prisma.documentSignRequest.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Pengajuan E-Sign tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.status !== "PENDING_SIGNATURE") {
      return NextResponse.json(
        {
          success: false,
          error: `Dokumen berstatus ${existing.status} tidak dapat ditandatangani atau ditolak pada tahap ini (wajib PENDING_SIGNATURE).`,
        },
        { status: 400 }
      );
    }

    // Re-verify signer password before executing signature (or if provided on reject)
    if (action === "SIGN" || (password && password.length > 0)) {
      const signerAccount = await prisma.user.findUnique({
        where: { id: user.id },
        select: { id: true, passwordHash: true },
      });

      const isPasswordValid =
        signerAccount &&
        password &&
        (await bcrypt.compare(password, signerAccount.passwordHash));

      if (!isPasswordValid) {
        await prisma.auditLog.create({
          data: {
            actorId: user.id,
            action: "ESIGN_SIGN_PASSWORD_FAILED",
            entity: "DocumentSignRequest",
            entityId: existing.id,
            meta: {
              trackingCode: existing.trackingCode,
              attemptedAction: action,
            },
            ip,
          },
        });

        return NextResponse.json(
          {
            success: false,
            error: "Verifikasi kata sandi penandatangan gagal. Kata sandi salah.",
          },
          { status: 403 }
        );
      }
    }

    if (action === "REJECT") {
      const rejected = await prisma.$transaction(async (tx) => {
        const doc = await tx.documentSignRequest.update({
          where: { id: existing.id },
          data: {
            status: "REJECTED",
            signerId: user.id,
            notes: notes?.trim() || null,
          },
          include: ESIGN_REQUEST_INCLUDE,
        });

        await tx.documentSignLog.create({
          data: {
            requestId: doc.id,
            actorId: user.id,
            fromStatus: "PENDING_SIGNATURE",
            toStatus: "REJECTED",
            action: "REJECTED",
            notes: notes?.trim() || null,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: user.id,
            action: "ESIGN_DOCUMENT_REJECTED",
            entity: "DocumentSignRequest",
            entityId: doc.id,
            meta: {
              trackingCode: doc.trackingCode,
              documentNumber: doc.documentNumber,
              reason: notes?.trim() || null,
            },
            ip,
          },
        });

        return doc;
      });

      revalidatePath("/admin");
      revalidatePath("/admin/esign");
      return NextResponse.json({ success: true, data: rejected });
    }

    // action === "SIGN"
    const slotResolution = resolveSignerSlot(
      existing.signerRoleTarget,
      signerSlot,
      user.role,
      existing.dekanSignedAt,
      existing.kaprodiSignedAt
    );

    if (!slotResolution.ok) {
      return NextResponse.json(
        { success: false, error: slotResolution.error },
        { status: 400 }
      );
    }

    const activeSlot = slotResolution.slot;

    // For dual-signature, stamp on top of the partially-signed PDF if the first signature already exists
    let sourcePdfBuffer: Buffer;
    const basePdfUrl =
      existing.signerRoleTarget === "DEKAN_AND_KAPRODI" &&
      existing.signedFileUrl
        ? existing.signedFileUrl
        : existing.originalFileUrl;

    if (basePdfUrl) {
      sourcePdfBuffer = await readEsignPdfFromUrl(basePdfUrl);
    } else if (existing.mode === "TEMPLATE_GENERATE" && existing.templateType) {
      const templateDataObj =
        existing.templateData &&
        typeof existing.templateData === "object" &&
        !Array.isArray(existing.templateData)
          ? (existing.templateData as Record<string, unknown>)
          : {};
      sourcePdfBuffer = await generateTemplatePdf({
        templateType: existing.templateType,
        templateData: templateDataObj,
        documentNumber: existing.documentNumber,
        signerRoleTarget: existing.signerRoleTarget,
        trackingCode: existing.trackingCode,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Berkas PDF sumber tidak ditemukan untuk ditandatangani.",
        },
        { status: 404 }
      );
    }

    const defaultPosition =
      activeSlot === "KAPRODI" &&
      existing.signerRoleTarget === "DEKAN_AND_KAPRODI"
        ? existing.kaprodiQrPosition ?? { page: 1, x: 56, y: 80 }
        : existing.qrPosition ?? { page: 1, x: 420, y: 80 };

    const effectiveQrPosition = qrPositionSchema.parse(
      qrPosition ?? defaultPosition
    );
    const signedAtNow = new Date();
    const baseUrl = resolveVerificationBaseUrl(request);
    const verificationUrl = `${baseUrl}/verifikasi/${existing.verificationToken}`;
    const slotTitle =
      activeSlot === "KAPRODI"
        ? "Ketua Program Studi Ilmu Hukum"
        : "Dekan Fakultas Hukum";

    const { pdfBuffer: stampedPdfBuffer, documentHash } =
      await stampElectronicSignature({
        pdfBuffer: sourcePdfBuffer,
        verificationToken: existing.verificationToken,
        verificationUrl,
        signerName: user.name,
        signerTitle: slotTitle,
        documentNumber: existing.documentNumber,
        signedAt: signedAtNow,
        qrPosition: effectiveQrPosition,
      });

    const hasDekanAfter =
      activeSlot === "DEKAN" || Boolean(existing.dekanSignedAt);
    const hasKaprodiAfter =
      activeSlot === "KAPRODI" || Boolean(existing.kaprodiSignedAt);
    const isFullySigned =
      existing.signerRoleTarget === "DEKAN_AND_KAPRODI"
        ? hasDekanAfter && hasKaprodiAfter
        : true;
    const nextStatus = isFullySigned ? "SIGNED" : "PENDING_SIGNATURE";

    const outputFilename = isFullySigned
      ? `${existing.trackingCode}-signed-${Date.now()}.pdf`
      : `${existing.trackingCode}-partial-${activeSlot.toLowerCase()}-${Date.now()}.pdf`;

    const signedFileUrl = await saveEsignPdf(
      "signed",
      outputFilename,
      stampedPdfBuffer
    );

    const logAction = isFullySigned
      ? "SIGNED"
      : activeSlot === "DEKAN"
      ? "SIGNED_BY_DEKAN"
      : "SIGNED_BY_KAPRODI";

    const logNotes =
      notes?.trim() ||
      (isFullySigned
        ? `Dokumen disahkan secara elektronik oleh ${user.name} (${slotTitle}).`
        : `Ditandatangani oleh ${user.name} (${slotTitle}); menunggu tanda tangan ${
            activeSlot === "DEKAN" ? "Kaprodi" : "Dekan"
          }.`);

    const signedRecord = await prisma.$transaction(async (tx) => {
      const doc = await tx.documentSignRequest.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          signedFileUrl,
          documentHash,
          ...(activeSlot === "DEKAN"
            ? {
                dekanSignerId: user.id,
                dekanSignedAt: signedAtNow,
                qrPosition: effectiveQrPosition,
              }
            : {
                kaprodiSignerId: user.id,
                kaprodiSignedAt: signedAtNow,
                ...(existing.signerRoleTarget === "DEKAN_AND_KAPRODI"
                  ? { kaprodiQrPosition: effectiveQrPosition }
                  : { qrPosition: effectiveQrPosition }),
              }),
          ...(isFullySigned && {
            signerId: user.id,
            signedAt: signedAtNow,
          }),
          ...(notes !== undefined && { notes: notes?.trim() || null }),
        },
        include: ESIGN_REQUEST_INCLUDE,
      });

      await tx.documentSignLog.create({
        data: {
          requestId: doc.id,
          actorId: user.id,
          fromStatus: "PENDING_SIGNATURE",
          toStatus: nextStatus,
          action: logAction,
          notes: logNotes,
          meta: {
            slot: activeSlot,
            isFullySigned,
            documentHash,
            signedFileUrl,
            verificationUrl,
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: isFullySigned
            ? "ESIGN_DOCUMENT_SIGNED"
            : "ESIGN_PARTIAL_SIGNED",
          entity: "DocumentSignRequest",
          entityId: doc.id,
          meta: {
            trackingCode: doc.trackingCode,
            documentNumber: doc.documentNumber,
            slot: activeSlot,
            isFullySigned,
            documentHash,
            signerRoleTarget: doc.signerRoleTarget,
          },
          ip,
        },
      });

      return doc;
    });

    revalidatePath("/admin");
    revalidatePath("/admin/esign");
    revalidatePath(`/verifikasi/${existing.verificationToken}`);

    return NextResponse.json({
      success: true,
      data: signedRecord,
    });
  } catch (error) {
    console.error("Failed to sign E-Sign document:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal menandatangani dokumen secara elektronik.",
      },
      { status: 500 }
    );
  }
}
