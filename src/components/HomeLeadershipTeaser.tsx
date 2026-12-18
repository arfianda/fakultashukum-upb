"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, History, Landmark, User } from "lucide-react";
import { FacultyItem } from "@/data/initialData";
import type { LeadershipPeriodDTO } from "@/lib/leadershipService";
import { LeadershipArchive } from "@/components/LeadershipArchive";

interface NormalizedLeaderCard {
  id: string;
  displayName: string;
  displayRole: string;
  nip: string | null;
  photoUrl: string;
  profileHref: string | null;
  researchLink: string | null;
}

export function HomeLeadershipTeaser({
  currentPeriod,
  className = "bg-[#F6F5F2]",
}: {
  faculty?: FacultyItem[];
  currentPeriod?: LeadershipPeriodDTO | null;
  className?: string;
}) {
  const leaders: NormalizedLeaderCard[] = (currentPeriod?.members ?? []).map(
    (member) => ({
      id: member.id,
      displayName: member.displayName,
      displayRole: member.roleTitle,
      nip: member.displayNip,
      photoUrl: member.displayPhotoUrl,
      profileHref: member.facultySlug ? `/dosen/${member.facultySlug}` : null,
      researchLink: member.researchLink,
    })
  );

  if (!currentPeriod || leaders.length === 0) return null;

  const periodLabel = currentPeriod.label;

  const gridLayoutClass =
    leaders.length === 1
      ? "grid-cols-1 max-w-md mx-auto gap-8"
      : leaders.length === 2
      ? "grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8"
      : leaders.length === 3
      ? "grid-cols-1 md:grid-cols-3 gap-6"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6";

  return (
    <section
      id="pimpinan"
      className={`py-16 lg:py-20 border-t border-[#E4E1DB] ${className}`}
      aria-label="Jajaran Pimpinan Fakultas Hukum"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-6 mb-10 border-b border-[#D6D2C9] gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#890C25] font-bold mb-2">
              <Landmark className="w-3.5 h-3.5 text-[#C28D39]" />
              <span>JAJARAN PIMPINAN &bull; FAKULTAS HUKUM</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#181A18] font-normal tracking-tight">
              Kepemimpinan Akademik
            </h2>
            {periodLabel && (
              <p className="text-xs sm:text-sm text-[#544942] mt-1.5">
                Periode Berjalan:{" "}
                <span className="font-semibold text-[#181A18]">
                  {periodLabel}
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <Link
              href="/tentang/sejarah-kepemimpinan"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#FAF7F2] text-[#890C25] border border-[#D6D2C9] hover:border-[#890C25]/50 text-xs font-bold uppercase tracking-wider transition-all shadow-xs group"
            >
              <History className="w-3.5 h-3.5 text-[#C28D39]" />
              <span>Sejarah Kepemimpinan</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/dosen"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm hover:shadow-md group"
            >
              <span>Lihat Seluruh Dosen &amp; Staf</span>
              <ArrowRight className="w-4 h-4 text-[#EFE5D2] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Adaptive Leadership Grid */}
        <div className={`grid ${gridLayoutClass}`}>
          {leaders.map((leader, idx) => {
            const cardImage = (
              <div className="relative w-full aspect-[3/4] bg-[#FAF7F2] border-b border-[#E4E1DB] overflow-hidden flex items-center justify-center">
                {leader.photoUrl ? (
                  <Image
                    src={leader.photoUrl}
                    alt={leader.displayName}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-top group-hover:scale-103 transition-transform duration-500"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 text-[#9C8F85] px-4 text-center">
                    <div className="w-16 h-16 rounded-full bg-white border border-[#E4E1DB] flex items-center justify-center">
                      <User className="w-7 h-7 text-[#890C25]/45" />
                    </div>
                  </div>
                )}
              </div>
            );

            return (
              <motion.article
                key={leader.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="bg-white border border-[#E4E1DB] hover:border-[#890C25]/50 transition-all shadow-xs hover:shadow-md flex flex-col justify-between group overflow-hidden"
              >
                <div>
                  {leader.profileHref ? (
                    <Link href={leader.profileHref} className="block">
                      {cardImage}
                    </Link>
                  ) : (
                    cardImage
                  )}

                  <div className="p-5">
                    <span className="inline-block text-[10px] font-bold text-[#C28D39] uppercase tracking-wider mb-1.5">
                      {leader.nip && leader.nip !== "-"
                        ? `NIP. ${leader.nip}`
                        : "STRUKTURAL FAKULTAS"}
                    </span>
                    {leader.profileHref ? (
                      <Link href={leader.profileHref} className="block">
                        <h3 className="font-serif text-lg font-semibold text-[#181A18] group-hover:text-[#890C25] transition-colors leading-snug mb-1.5">
                          {leader.displayName}
                        </h3>
                      </Link>
                    ) : (
                      <h3 className="font-serif text-lg font-semibold text-[#181A18] leading-snug mb-1.5">
                        {leader.displayName}
                      </h3>
                    )}
                    <p className="text-xs font-medium text-[#544942] leading-snug line-clamp-2">
                      {leader.displayRole}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-[#F4ECE1] flex items-center justify-between bg-[#FAF7F2]/60">
                  {leader.profileHref ? (
                    <Link
                      href={leader.profileHref}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#890C25] hover:text-[#6B081B]"
                    >
                      <span>Profil</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  ) : (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#73655D]">
                      Pejabat Struktural
                    </span>
                  )}

                  {leader.researchLink && (
                    <a
                      href={leader.researchLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#544942] hover:text-[#890C25]"
                    >
                      <span>SINTA</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Arsip Periode Kepengurusan Sebelumnya */}
        <LeadershipArchive />
      </div>
    </section>
  );
}
