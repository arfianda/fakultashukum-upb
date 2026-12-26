import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const ESIGN_REQUEST_INCLUDE = {
  requester: {
    select: {
      id: true,
      name: true,
      email: true,
      identifier: true,
      role: true,
    },
  },
  verifiedBy: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
  signer: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
  dekanSigner: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
  kaprodiSigner: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
  logs: {
    orderBy: { createdAt: "desc" as const },
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          role: true,
        },
      },
    },
  },
} satisfies Prisma.DocumentSignRequestInclude;

export type EsignRequestRecord = Prisma.DocumentSignRequestGetPayload<{
  include: typeof ESIGN_REQUEST_INCLUDE;
}>;

export interface SerializedEsignLog {
  id: string;
  requestId: string;
  actorId: number | null;
  fromStatus: string | null;
  toStatus: string | null;
  action: string;
  notes: string | null;
  meta: unknown;
  createdAt: string;
  actor: {
    id: number;
    name: string;
    role: string;
  } | null;
}

export interface SerializedEsignRequest {
  id: string;
  trackingCode: string;
  documentNumber: string | null;
  mode: "UPLOAD_PDF" | "TEMPLATE_GENERATE";
  templateType: string | null;
  templateData: Record<string, unknown> | null;
  title: string;
  status:
    | "SUBMITTED"
    | "REVISION_NEEDED"
    | "PENDING_SIGNATURE"
    | "SIGNED"
    | "REJECTED";
  signerRoleTarget: "DEKAN" | "KAPRODI" | "DEKAN_AND_KAPRODI";
  requesterId: number;
  verifiedById: number | null;
  signerId: number | null;
  dekanSignerId: number | null;
  dekanSignedAt: string | null;
  kaprodiSignerId: number | null;
  kaprodiSignedAt: string | null;
  originalFileUrl: string | null;
  signedFileUrl: string | null;
  verificationToken: string;
  documentHash: string | null;
  qrPosition: { page?: number; x?: number; y?: number } | null;
  kaprodiQrPosition: { page?: number; x?: number; y?: number } | null;
  notes: string | null;
  signedAt: string | null;
  createdAt: string;
  updatedAt: string;
  requester: {
    id: number;
    name: string;
    email: string;
    identifier: string | null;
    role: string;
  };
  verifiedBy: {
    id: number;
    name: string;
    email: string;
    role: string;
  } | null;
  signer: {
    id: number;
    name: string;
    email: string;
    role: string;
  } | null;
  dekanSigner: {
    id: number;
    name: string;
    email: string;
    role: string;
  } | null;
  kaprodiSigner: {
    id: number;
    name: string;
    email: string;
    role: string;
  } | null;
  logs: SerializedEsignLog[];
}

export function serializeEsignRequest(
  item: EsignRequestRecord
): SerializedEsignRequest {
  return {
    id: item.id,
    trackingCode: item.trackingCode,
    documentNumber: item.documentNumber,
    mode: item.mode,
    templateType: item.templateType,
    templateData:
      item.templateData &&
      typeof item.templateData === "object" &&
      !Array.isArray(item.templateData)
        ? (item.templateData as Record<string, unknown>)
        : null,
    title: item.title,
    status: item.status,
    signerRoleTarget: item.signerRoleTarget,
    requesterId: item.requesterId,
    verifiedById: item.verifiedById,
    signerId: item.signerId,
    dekanSignerId: item.dekanSignerId,
    dekanSignedAt: item.dekanSignedAt ? item.dekanSignedAt.toISOString() : null,
    kaprodiSignerId: item.kaprodiSignerId,
    kaprodiSignedAt: item.kaprodiSignedAt
      ? item.kaprodiSignedAt.toISOString()
      : null,
    originalFileUrl: item.originalFileUrl,
    signedFileUrl: item.signedFileUrl,
    verificationToken: item.verificationToken,
    documentHash: item.documentHash,
    qrPosition:
      item.qrPosition &&
      typeof item.qrPosition === "object" &&
      !Array.isArray(item.qrPosition)
        ? (item.qrPosition as { page?: number; x?: number; y?: number })
        : null,
    kaprodiQrPosition:
      item.kaprodiQrPosition &&
      typeof item.kaprodiQrPosition === "object" &&
      !Array.isArray(item.kaprodiQrPosition)
        ? (item.kaprodiQrPosition as { page?: number; x?: number; y?: number })
        : null,
    notes: item.notes,
    signedAt: item.signedAt ? item.signedAt.toISOString() : null,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    requester: item.requester,
    verifiedBy: item.verifiedBy,
    signer: item.signer,
    dekanSigner: item.dekanSigner,
    kaprodiSigner: item.kaprodiSigner,
    logs: item.logs.map((log) => ({
      id: log.id,
      requestId: log.requestId,
      actorId: log.actorId,
      fromStatus: log.fromStatus,
      toStatus: log.toStatus,
      action: log.action,
      notes: log.notes,
      meta: log.meta,
      createdAt: log.createdAt.toISOString(),
      actor: log.actor,
    })),
  };
}

export async function getEsignBadgeCountForRole(role: string): Promise<number> {
  if (role === "ADMIN" || role === "SUPER_ADMIN") {
    return prisma.documentSignRequest.count({
      where: { status: "SUBMITTED" },
    });
  }
  if (role === "DEKAN" || role === "WADEK") {
    return prisma.documentSignRequest.count({
      where: { status: "PENDING_SIGNATURE" },
    });
  }
  return 0;
}

export async function getEsignRequestsForUser(user: {
  id: number;
  role: string;
}): Promise<SerializedEsignRequest[]> {
  let where: Prisma.DocumentSignRequestWhereInput | undefined;

  if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
    where = undefined;
  } else if (user.role === "DEKAN" || user.role === "WADEK") {
    where = {
      status: {
        in: ["PENDING_SIGNATURE", "SIGNED"],
      },
    };
  } else {
    where = {
      requesterId: user.id,
    };
  }

  const rows = await prisma.documentSignRequest.findMany({
    where,
    orderBy: [{ createdAt: "desc" }],
    include: ESIGN_REQUEST_INCLUDE,
  });

  return rows.map(serializeEsignRequest);
}
