import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  ShieldAlert,
  FileText,
  UserCheck,
  Calendar,
  Hash,
  ArrowLeft,
  Download,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSignerRoleTitle } from "@/lib/validations/esign";

export const dynamic = "force-dynamic";

interface VerificationPageProps {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({
  params,
}: VerificationPageProps): Promise<Metadata> {
  const { token } = await params;
  const cleanToken = token?.trim();

  if (!cleanToken) {
    return {
      title: "Verifikasi Dokumen Elektronik | Fakultas Hukum UPB",
    };
  }

  const record = await prisma.documentSignRequest.findUnique({
    where: { verificationToken: cleanToken },
    select: { title: true, status: true },
  });

  if (!record || record.status !== "SIGNED") {
    return {
      title: "Dokumen Tidak Valid | Verifikasi E-Sign FH UPB",
      description:
        "Hasil verifikasi keaslian tanda tangan elektronik Fakultas Hukum Universitas Pelita Bangsa.",
    };
  }

  return {
    title: `Terverifikasi: ${record.title} | E-Sign FH UPB`,
    description:
      "Dokumen resmi bertanda tangan elektronik Fakultas Hukum Universitas Pelita Bangsa.",
  };
}

function formatSignedDate(date: Date | null): string {
  if (!date) return "-";
  return date.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }) + " WIB";
}

function formatHashSnippet(hash: string | null): string {
  if (!hash) return "-";
  if (hash.length <= 28) return hash;
  return `${hash.slice(0, 16)}...${hash.slice(-12)}`;
}

export default async function DocumentVerificationPage({
  params,
}: VerificationPageProps) {
  const { token } = await params;
  const cleanToken = token?.trim() || "";

  const record = cleanToken
    ? await prisma.documentSignRequest.findUnique({
        where: { verificationToken: cleanToken },
        select: {
          trackingCode: true,
          documentNumber: true,
          title: true,
          status: true,
          signerRoleTarget: true,
          signedAt: true,
          dekanSignedAt: true,
          kaprodiSignedAt: true,
          documentHash: true,
          signedFileUrl: true,
          requester: {
            select: { name: true },
          },
          signer: {
            select: { name: true },
          },
          dekanSigner: {
            select: { name: true },
          },
          kaprodiSigner: {
            select: { name: true },
          },
        },
      })
    : null;

  const isVerified = Boolean(record && record.status === "SIGNED");

  return (
    <section className="pt-28 sm:pt-32 pb-20 bg-[#FAF7F2] min-h-[82vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Institutional Banner */}
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_8px_32px_rgba(28,27,27,0.05)] overflow-hidden">
          {/* Maroon Header Strip */}
          <div className="bg-gradient-to-r from-[#710912] via-[#5A070E] to-[#48060B] px-6 sm:px-8 py-6 text-white">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow-xs">
                  <Image
                    src="/images/logo-upb.png"
                    alt="Logo Universitas Pelita Bangsa"
                    width={44}
                    height={44}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#EFE5D2]/85 block">
                    Verifikasi Tanda Tangan Elektronik
                  </span>
                  <h1 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug">
                    Fakultas Hukum Universitas Pelita Bangsa
                  </h1>
                </div>
              </div>
              <Lock className="w-5 h-5 text-[#EFE5D2]/70 shrink-0 hidden sm:block" />
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 sm:p-8">
            {isVerified && record ? (
              <div className="space-y-6">
                {/* Verified Status Badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-900">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        DOKUMEN SAH &amp; TERVERIFIKASI
                      </span>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        Dokumen tercatat resmi dan ditandatangani secara elektronik pada sistem FH UPB.
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white border border-emerald-200 text-[11px] font-mono font-bold text-emerald-900 self-start sm:self-center shrink-0">
                    {record.trackingCode}
                  </span>
                </div>

                {/* Metadata Grid */}
                <dl className="divide-y divide-[#FAF7F2] border border-[#E2D9C8] rounded-2xl overflow-hidden bg-white">
                  <div className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4 bg-[#FAF7F2]/50">
                    <dt className="text-xs font-semibold text-[#73655D] flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-[#710912]" />
                      <span>Judul Dokumen</span>
                    </dt>
                    <dd className="sm:col-span-2 font-serif text-sm sm:text-base font-bold text-[#0D0D0D]">
                      {record.title}
                    </dd>
                  </div>

                  <div className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                    <dt className="text-xs font-semibold text-[#73655D]">
                      Nomor Surat
                    </dt>
                    <dd className="sm:col-span-2 font-mono text-xs sm:text-sm font-bold text-[#710912]">
                      {record.documentNumber || "-"}
                    </dd>
                  </div>

                  <div className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4 bg-[#FAF7F2]/50">
                    <dt className="text-xs font-semibold text-[#73655D] flex items-center gap-2">
                      <UserCheck className="w-3.5 h-3.5 text-[#710912]" />
                      <span>Penandatangan</span>
                    </dt>
                    <dd className="sm:col-span-2 space-y-2">
                      {record.signerRoleTarget === "DEKAN_AND_KAPRODI" ? (
                        <>
                          <div className="p-2.5 rounded-xl bg-white border border-[#E2D9C8]">
                            <div className="text-xs sm:text-sm font-bold text-[#0D0D0D]">
                              {record.dekanSigner?.name ||
                                record.signer?.name ||
                                "Dekan Fakultas Hukum"}
                            </div>
                            <div className="text-[11px] text-[#544942]">
                              Dekan Fakultas Hukum &bull;{" "}
                              {formatSignedDate(
                                record.dekanSignedAt || record.signedAt
                              )}
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-white border border-[#E2D9C8]">
                            <div className="text-xs sm:text-sm font-bold text-[#0D0D0D]">
                              {record.kaprodiSigner?.name ||
                                record.signer?.name ||
                                "Ketua Program Studi Ilmu Hukum"}
                            </div>
                            <div className="text-[11px] text-[#544942]">
                              Ketua Program Studi Ilmu Hukum &bull;{" "}
                              {formatSignedDate(
                                record.kaprodiSignedAt || record.signedAt
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-xs sm:text-sm font-bold text-[#0D0D0D]">
                            {record.dekanSigner?.name ||
                              record.kaprodiSigner?.name ||
                              record.signer?.name ||
                              "Pimpinan Fakultas Hukum UPB"}
                          </div>
                          <div className="text-xs text-[#544942] mt-0.5">
                            {getSignerRoleTitle(record.signerRoleTarget)}
                          </div>
                        </>
                      )}
                    </dd>
                  </div>

                  <div className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                    <dt className="text-xs font-semibold text-[#73655D]">
                      Pemohon
                    </dt>
                    <dd className="sm:col-span-2 text-xs sm:text-sm font-medium text-[#0D0D0D]">
                      {record.requester?.name || "-"}
                    </dd>
                  </div>

                  <div className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4 bg-[#FAF7F2]/50">
                    <dt className="text-xs font-semibold text-[#73655D] flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#710912]" />
                      <span>Tanggal Penandatanganan</span>
                    </dt>
                    <dd className="sm:col-span-2 text-xs sm:text-sm font-semibold text-[#0D0D0D]">
                      {formatSignedDate(record.signedAt)}
                    </dd>
                  </div>

                  <div className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                    <dt className="text-xs font-semibold text-[#73655D] flex items-center gap-2">
                      <Hash className="w-3.5 h-3.5 text-[#710912]" />
                      <span>Hash SHA-256</span>
                    </dt>
                    <dd className="sm:col-span-2 space-y-1">
                      <div className="inline-block px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E2D9C8] font-mono text-xs font-bold text-[#0D0D0D]">
                        {formatHashSnippet(record.documentHash)}
                      </div>
                      {record.documentHash && (
                        <p className="font-mono text-[10px] text-[#73655D] break-all">
                          {record.documentHash}
                        </p>
                      )}
                    </dd>
                  </div>
                </dl>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#E2D9C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#0D0D0D] transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali ke Portal FH UPB</span>
                  </Link>

                  {record.signedFileUrl && (
                    <a
                      href={record.signedFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold shadow-xs transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>Unduh Dokumen Bertanda Tangan (PDF)</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-6 space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-7 h-7" />
                </div>

                <div className="space-y-2 max-w-lg mx-auto">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-rose-100 text-rose-900 text-[11px] font-bold uppercase tracking-wider">
                    DOKUMEN TIDAK VALID
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0D0D0D]">
                    Token Verifikasi Tidak Ditemukan atau Belum Disahkan
                  </h2>
                  <p className="text-xs sm:text-sm text-[#544942] leading-relaxed">
                    {record
                      ? `Dokumen dengan kode ${record.trackingCode} saat ini berstatus ${record.status} dan belum memiliki tanda tangan elektronik resmi.`
                      : "Token verifikasi yang dipindai tidak terdaftar pada basis data Layanan E-Sign Fakultas Hukum Universitas Pelita Bangsa."}
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali ke Beranda FH UPB</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
