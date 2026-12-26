import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSignerRoleTitle } from "@/lib/validations/esign";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const cleanToken = token?.trim();

  if (!cleanToken) {
    return NextResponse.json(
      {
        success: false,
        valid: false,
        error: "Token verifikasi tidak valid.",
      },
      { status: 400 }
    );
  }

  try {
    const record = await prisma.documentSignRequest.findUnique({
      where: { verificationToken: cleanToken },
      select: {
        trackingCode: true,
        documentNumber: true,
        title: true,
        mode: true,
        templateType: true,
        status: true,
        signerRoleTarget: true,
        signedAt: true,
        dekanSignedAt: true,
        kaprodiSignedAt: true,
        documentHash: true,
        signedFileUrl: true,
        requester: {
          select: {
            name: true,
          },
        },
        signer: {
          select: {
            name: true,
            role: true,
          },
        },
        dekanSigner: {
          select: {
            name: true,
          },
        },
        kaprodiSigner: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!record) {
      return NextResponse.json(
        {
          success: false,
          valid: false,
          error: "Dokumen tidak ditemukan atau token verifikasi tidak valid.",
        },
        { status: 404 }
      );
    }

    if (record.status !== "SIGNED") {
      return NextResponse.json(
        {
          success: true,
          valid: false,
          status: record.status,
          error: "Dokumen ini belum memiliki tanda tangan elektronik yang sah.",
        },
        { status: 200 }
      );
    }

    const signers =
      record.signerRoleTarget === "DEKAN_AND_KAPRODI"
        ? [
            {
              role: "Dekan Fakultas Hukum",
              name:
                record.dekanSigner?.name ||
                record.signer?.name ||
                "Dekan Fakultas Hukum",
              signedAt: record.dekanSignedAt || record.signedAt,
            },
            {
              role: "Ketua Program Studi Ilmu Hukum",
              name:
                record.kaprodiSigner?.name ||
                record.signer?.name ||
                "Ketua Program Studi Ilmu Hukum",
              signedAt: record.kaprodiSignedAt || record.signedAt,
            },
          ]
        : [
            {
              role: getSignerRoleTitle(record.signerRoleTarget),
              name:
                record.dekanSigner?.name ||
                record.kaprodiSigner?.name ||
                record.signer?.name ||
                "Pimpinan Fakultas Hukum UPB",
              signedAt: record.signedAt,
            },
          ];

    return NextResponse.json({
      success: true,
      valid: true,
      data: {
        trackingCode: record.trackingCode,
        documentNumber: record.documentNumber,
        title: record.title,
        mode: record.mode,
        templateType: record.templateType,
        status: record.status,
        signerRoleTarget: record.signerRoleTarget,
        signerName: signers.map((s) => s.name).join(" & "),
        signerTitle: getSignerRoleTitle(record.signerRoleTarget),
        signers,
        requesterName: record.requester?.name || "-",
        signedAt: record.signedAt,
        documentHash: record.documentHash,
        signedFileUrl: record.signedFileUrl,
      },
    });
  } catch (error) {
    console.error("Failed to verify E-Sign token:", error);
    return NextResponse.json(
      {
        success: false,
        valid: false,
        error: "Terjadi kendala saat memverifikasi dokumen.",
      },
      { status: 500 }
    );
  }
}
