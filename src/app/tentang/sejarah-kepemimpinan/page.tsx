import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, ExternalLink, History, Landmark, User } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  getAllLeadershipPeriods,
  type LeadershipMemberDTO,
  type LeadershipPeriodDTO,
} from "@/lib/leadershipService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Struktural & Sejarah Kepemimpinan | Fakultas Hukum UPB",
  description:
    "Jajaran pimpinan Fakultas Hukum Universitas Pelita Bangsa periode berjalan serta arsip estafet kepemimpinan dari masa ke masa.",
};

function getAdaptiveGridClass(count: number): string {
  if (count <= 1) return "grid-cols-1 max-w-md mx-auto gap-8";
  if (count === 2) return "grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8";
  if (count === 3) return "grid-cols-1 md:grid-cols-3 gap-6";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6";
}

function LeaderPortraitCard({
  member,
  variant = "current",
}: {
  member: LeadershipMemberDTO;
  variant?: "current" | "archive";
}) {
  const profileHref = member.facultySlug ? `/dosen/${member.facultySlug}` : null;
  const isCurrent = variant === "current";

  const imageBlock = (
    <div className="relative w-full aspect-[3/4] bg-[#FAF7F2] border-b border-[#E4E1DB] overflow-hidden flex items-center justify-center">
      {member.displayPhotoUrl ? (
        <Image
          src={member.displayPhotoUrl}
          alt={member.displayName}
          fill
          sizes={
            isCurrent
              ? "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              : "(max-width: 768px) 100vw, 25vw"
          }
          className="object-cover object-top group-hover:scale-103 transition-transform duration-500"
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 text-[#9C8F85] px-4 text-center">
          <div className="w-16 h-16 rounded-full bg-white border border-[#E4E1DB] flex items-center justify-center">
            <User className="w-7 h-7 text-[#890C25]/45" />
          </div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#73655D]">
            Arsip Kepemimpinan
          </span>
        </div>
      )}
    </div>
  );

  return (
    <article className="bg-white border border-[#E4E1DB] hover:border-[#890C25]/50 transition-all shadow-xs hover:shadow-md flex flex-col justify-between group overflow-hidden">
      <div>
        {profileHref ? (
          <Link href={profileHref} className="block">
            {imageBlock}
          </Link>
        ) : (
          imageBlock
        )}

        <div className={isCurrent ? "p-6" : "p-5"}>
          <span className="inline-block text-[10px] font-bold text-[#C28D39] uppercase tracking-wider mb-1.5">
            {member.displayNip && member.displayNip !== "-"
              ? `NIP. ${member.displayNip}`
              : "STRUKTURAL FAKULTAS"}
          </span>

          {profileHref ? (
            <Link href={profileHref} className="block">
              <h3
                className={`font-serif font-semibold text-[#181A18] group-hover:text-[#890C25] transition-colors leading-snug mb-1.5 ${
                  isCurrent ? "text-xl" : "text-lg"
                }`}
              >
                {member.displayName}
              </h3>
            </Link>
          ) : (
            <h3
              className={`font-serif font-semibold text-[#181A18] leading-snug mb-1.5 ${
                isCurrent ? "text-xl" : "text-lg"
              }`}
            >
              {member.displayName}
            </h3>
          )}

          <p className="text-xs sm:text-sm font-medium text-[#544942] leading-snug">
            {member.roleTitle}
          </p>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-[#F4ECE1] flex items-center justify-between bg-[#FAF7F2]/60">
        {profileHref ? (
          <Link
            href={profileHref}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#890C25] hover:text-[#6B081B]"
          >
            <span>Lihat Profil Dosen</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        ) : (
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#73655D]">
            Arsip Struktural
          </span>
        )}

        {member.researchLink && (
          <a
            href={member.researchLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-[#544942] hover:text-[#890C25]"
          >
            <span>SINTA</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </article>
  );
}

export default async function SejarahKepemimpinanPage() {
  const periods: LeadershipPeriodDTO[] = await getAllLeadershipPeriods();
  const currentPeriod = periods.find((p) => p.isCurrent) ?? null;
  const archivePeriods = periods.filter((p) => !p.isCurrent);

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#181A18]">
      <PageHeader
        kicker="STRUKTURAL & ESTAFET KEPEMIMPINAN"
        title="Struktural & Sejarah Kepemimpinan Fakultas Hukum"
        description="Rekam jejak jajaran Dekanat dan Ketua Program Studi Ilmu Hukum Universitas Pelita Bangsa dari periode berjalan hingga arsip kepemimpinan sebelumnya."
        breadcrumbs={[
          { label: "Tentang", href: "/tentang" },
          { label: "Sejarah Kepemimpinan" },
        ]}
        actions={
          <Link
            href="/dosen"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm"
          >
            <span>Direktori Dewan Dosen</span>
            <ArrowRight className="w-4 h-4 text-[#EFE5D2]" />
          </Link>
        }
      />

      {/* Bagian 1: Pimpinan Periode Berjalan */}
      <section className="py-14 lg:py-18 bg-[#F6F5F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between pb-6 mb-10 border-b border-[#D6D2C9] gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#890C25] font-bold mb-2">
                <Landmark className="w-3.5 h-3.5 text-[#C28D39]" />
                <span>PERIODE BERJALAN</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#181A18] font-normal tracking-tight">
                {currentPeriod ? currentPeriod.label : "Kepemimpinan Akademik Aktif"}
              </h2>
              {currentPeriod?.description && (
                <p className="text-sm text-[#544942] mt-2 max-w-2xl">
                  {currentPeriod.description}
                </p>
              )}
            </div>

            {currentPeriod && (
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold self-start md:self-auto">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                Periode Aktif
              </span>
            )}
          </div>

          {currentPeriod && currentPeriod.members.length > 0 ? (
            <div className={`grid ${getAdaptiveGridClass(currentPeriod.members.length)}`}>
              {currentPeriod.members.map((member) => (
                <LeaderPortraitCard
                  key={member.id}
                  member={member}
                  variant="current"
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#E4E1DB] p-8 text-center text-sm text-[#544942]">
              Belum ada data pimpinan untuk periode berjalan.
            </div>
          )}
        </div>
      </section>

      {/* Bagian 2: Arsip & Linimasa Kepemimpinan */}
      <section className="py-14 lg:py-18 bg-white border-t border-[#E4E1DB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pb-6 mb-10 border-b border-[#D6D2C9]">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#890C25] font-bold mb-2">
              <History className="w-3.5 h-3.5 text-[#C28D39]" />
              <span>ARSIP &amp; LINIMASA KEPEMIMPINAN</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#181A18] font-normal tracking-tight">
              Periode Kepemimpinan Sebelumnya
            </h2>
            <p className="text-sm text-[#544942] mt-1.5 max-w-2xl">
              Dokumentasi struktural Dekanat dan Program Studi Ilmu Hukum dari periode terdahulu, diurutkan dari yang terbaru hingga terlama.
            </p>
          </div>

          {archivePeriods.length > 0 ? (
            <div className="relative pl-6 sm:pl-10 space-y-12 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-[#D6D2C9]">
              {archivePeriods.map((period) => (
                <div key={period.id} className="relative">
                  {/* Timeline Node */}
                  <span
                    className="absolute -left-6 sm:-left-10 top-1.5 w-5 h-5 sm:w-8 sm:h-8 rounded-full bg-[#FAF7F2] border-2 border-[#890C25] flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <Calendar className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-[#890C25]" />
                  </span>

                  <div className="bg-[#FAF7F2]/60 border border-[#E4E1DB] p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-6 border-b border-[#E4E1DB]">
                      <div>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#C28D39] mb-1">
                          Arsip Periode Struktural
                        </span>
                        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#181A18]">
                          {period.label}
                        </h3>
                        {period.description && (
                          <p className="text-xs sm:text-sm text-[#544942] mt-1">
                            {period.description}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#E4E1DB] text-xs font-semibold text-[#544942] self-start sm:self-auto">
                        {period.members.length} Pejabat Struktural
                      </span>
                    </div>

                    {period.members.length > 0 ? (
                      <div className={`grid ${getAdaptiveGridClass(period.members.length)}`}>
                        {period.members.map((member) => (
                          <LeaderPortraitCard
                            key={member.id}
                            member={member}
                            variant="archive"
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#544942]">
                        Tidak ada catatan pejabat pada periode ini.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#FAF7F2] border border-[#E4E1DB] p-8 text-center text-sm text-[#544942]">
              Belum ada arsip periode kepemimpinan sebelumnya.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
