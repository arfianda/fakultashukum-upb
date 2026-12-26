import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";

const ESIGN_UPLOAD_ROOT = path.resolve(
  process.cwd(),
  "public",
  "uploads",
  "esign"
);

/**
 * Persists an E-Sign PDF buffer inside public/uploads/esign/{drafts|signed}
 * and returns its public URL path.
 */
export async function saveEsignPdf(
  subDir: "drafts" | "signed",
  filename: string,
  buffer: Buffer
): Promise<string> {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  const targetDir = path.resolve(ESIGN_UPLOAD_ROOT, subDir);
  if (!targetDir.startsWith(ESIGN_UPLOAD_ROOT)) {
    throw new Error("Direktori penyimpanan E-Sign tidak valid.");
  }

  await mkdir(targetDir, { recursive: true });
  const targetFile = path.resolve(targetDir, safeName);
  if (!targetFile.startsWith(targetDir + path.sep)) {
    throw new Error("Nama file penyimpanan E-Sign tidak valid.");
  }

  await writeFile(targetFile, buffer);
  return `/uploads/esign/${subDir}/${safeName}`;
}

/**
 * Safely reads a previously stored E-Sign PDF given its public URL path.
 */
export async function readEsignPdfFromUrl(publicUrl: string): Promise<Buffer> {
  if (!publicUrl.startsWith("/uploads/esign/")) {
    throw new Error("Lokasi file PDF berada di luar direktori E-Sign.");
  }

  const relativePath = publicUrl.replace(/^\/uploads\/esign\//, "");
  const resolved = path.resolve(ESIGN_UPLOAD_ROOT, relativePath);
  if (!resolved.startsWith(ESIGN_UPLOAD_ROOT + path.sep)) {
    throw new Error("Akses path file PDF tidak diizinkan.");
  }

  return readFile(resolved);
}

/**
 * Generates the next sequential tracking code for the current year,
 * formatted as ESIGN-YYYY-NNNN (e.g. ESIGN-2026-0001).
 */
export async function generateNextTrackingCode(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `ESIGN-${year}-`;

  const latest = await prisma.documentSignRequest.findFirst({
    where: {
      trackingCode: {
        startsWith: prefix,
      },
    },
    orderBy: {
      trackingCode: "desc",
    },
    select: {
      trackingCode: true,
    },
  });

  let nextSeq = 1;
  if (latest?.trackingCode) {
    const suffix = latest.trackingCode.slice(prefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (Number.isFinite(parsed) && parsed >= 1) {
      nextSeq = parsed + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, "0")}`;
}

export function resolveVerificationBaseUrl(request: Request): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL;
  if (configured && configured.trim()) {
    return configured.trim().replace(/\/+$/, "");
  }
  try {
    return new URL(request.url).origin;
  } catch {
    return "http://localhost:3000";
  }
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}
