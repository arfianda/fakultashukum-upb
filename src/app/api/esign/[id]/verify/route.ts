import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { authorizeRole } from "@/lib/rbac";
import { generateTemplatePdf } from "@/lib/esign-pdf";
import { ESIGN_REQUEST_INCLUDE } from "@/lib/esign-queries";
import { getClientIp, saveEsignPdf } from "@/lib/esign-storage";
import { verifyRequestSchema } from "@/lib/validations/esign";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await authorizeRole("ADMIN", "SUPER_ADMIN");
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
    const parsed = verifyRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error:
            parsed.error.issues[0]?.message ||
            "Payload verifikasi tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.documentSignRequest.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Pengajuan E-Sign tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.status === "SIGNED" || existing.status === "REJECTED") {
      return NextResponse.json(
        {
          success: false,
          error: `Dokumen berstatus ${existing.status} sudah final dan tidak dapat diverifikasi ulang.`,
        },
        { status: 400 }
      );
    }

    const {
      action,
      documentNumber,
      notes,
      qrPosition,
      kaprodiQrPosition,
    } = parsed.data;
    const previousStatus = existing.status;

    if (action === "REQUEST_REVISION") {
      const updated = await prisma.$transaction(async (tx) => {
        const doc = await tx.documentSignRequest.update({
          where: { id: existing.id },
          data: {
            status: "REVISION_NEEDED",
            verifiedById: user.id,
            notes: notes?.trim() || null,
          },
          include: ESIGN_REQUEST_INCLUDE,
        });

        await tx.documentSignLog.create({
          data: {
            requestId: doc.id,
            actorId: user.id,
            fromStatus: previousStatus,
            toStatus: "REVISION_NEEDED",
            action: "REQUEST_REVISION",
            notes: notes?.trim() || null,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: user.id,
            action: "ESIGN_REVISION_REQUESTED",
            entity: "DocumentSignRequest",
            entityId: doc.id,
            meta: {
              trackingCode: doc.trackingCode,
              fromStatus: previousStatus,
              toStatus: "REVISION_NEEDED",
              notes: notes?.trim() || null,
            },
            ip,
          },
        });

        return doc;
      });

      revalidatePath("/admin");
      return NextResponse.json({ success: true, data: updated });
    }

    // action === "APPROVE_TO_SIGNER"
    const resolvedDocNumber =
      documentNumber !== undefined
        ? documentNumber?.trim() || null
        : existing.documentNumber;

    let updatedOriginalFileUrl = existing.originalFileUrl;

    if (existing.mode === "TEMPLATE_GENERATE" && existing.templateType) {
      const templateDataObj =
        existing.templateData &&
        typeof existing.templateData === "object" &&
        !Array.isArray(existing.templateData)
          ? (existing.templateData as Record<string, unknown>)
          : {};

      const regeneratedBuffer = await generateTemplatePdf({
        templateType: existing.templateType,
        templateData: templateDataObj,
        documentNumber: resolvedDocNumber,
        signerRoleTarget: existing.signerRoleTarget,
        trackingCode: existing.trackingCode,
      });

      updatedOriginalFileUrl = await saveEsignPdf(
        "drafts",
        `${existing.trackingCode}-verified-${Date.now()}.pdf`,
        regeneratedBuffer
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const doc = await tx.documentSignRequest.update({
        where: { id: existing.id },
        data: {
          status: "PENDING_SIGNATURE",
          verifiedById: user.id,
          documentNumber: resolvedDocNumber,
          originalFileUrl: updatedOriginalFileUrl,
          notes: notes !== undefined ? notes?.trim() || null : existing.notes,
          ...(qrPosition !== undefined && { qrPosition }),
          ...(kaprodiQrPosition !== undefined && { kaprodiQrPosition }),
        },
        include: ESIGN_REQUEST_INCLUDE,
      });

      await tx.documentSignLog.create({
        data: {
          requestId: doc.id,
          actorId: user.id,
          fromStatus: previousStatus,
          toStatus: "PENDING_SIGNATURE",
          action: "APPROVE_TO_SIGNER",
          notes:
            notes?.trim() ||
            (resolvedDocNumber
              ? `Terverifikasi dengan nomor surat ${resolvedDocNumber}.`
              : "Terverifikasi dan diteruskan ke penanda tangan."),
          meta: {
            documentNumber: resolvedDocNumber,
            regeneratedDraft: existing.mode === "TEMPLATE_GENERATE",
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "ESIGN_VERIFIED_TO_SIGNER",
          entity: "DocumentSignRequest",
          entityId: doc.id,
          meta: {
            trackingCode: doc.trackingCode,
            documentNumber: resolvedDocNumber,
            fromStatus: previousStatus,
            toStatus: "PENDING_SIGNATURE",
          },
          ip,
        },
      });

      return doc;
    });

    revalidatePath("/admin");
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Failed to verify E-Sign request:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memverifikasi pengajuan E-Sign.",
      },
      { status: 500 }
    );
  }
}
