"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Landmark } from "lucide-react";
import { FacultyItem } from "@/data/initialData";
import { CURRENT_LEADERSHIP_PERIOD } from "@/data/leadershipPeriods";
import { LeadershipArchive } from "@/components/LeadershipArchive";

function createLocalFacultySlug(name: string, fallbackTitle?: string): string {
  const source =
    name && name.trim().length > 0
      ? name.trim()
      : fallbackTitle || "jajaran-fakultas-hukum";
  return source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function HomeLeadershipTeaser({
  faculty,
  className = "bg-[#F6F5F2]",
}: {
  faculty: FacultyItem[];
  className?: string;
}) {
  const struktural = faculty.filter((f) => f.category === "struktural");
  const leaders = (struktural.length > 0 ? struktural : faculty).slice(0, 4);

  if (leaders.length === 0) return null;

  const gridColsClass =
    leaders.length <= 2
      ? "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto"
      : leaders.length === 3
      ? "grid-cols-1 sm:grid-cols-3 max-w-5xl mx-auto"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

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
            {CURRENT_LEADERSHIP_PERIOD && (
              <p className="text-xs sm:text-sm text-[#544942] mt-1.5">
                Periode Berjalan:{" "}
                <span className="font-semibold text-[#181A18]">
                  {CURRENT_LEADERSHIP_PERIOD.period}
                </span>
              </p>
            )}
          </div>

          <Link
            href="/dosen"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm hover:shadow-md group self-start md:self-auto"
          >
            <span>Lihat Seluruh Dosen &amp; Staf</span>
            <ArrowRight className="w-4 h-4 text-[#EFE5D2] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 1-Row Uniform Leadership Grid */}
        <div className={`grid ${gridColsClass} gap-6`}>
          {leaders.map((leader, idx) => {
            const hasName = Boolean(leader.name && leader.name.trim().length > 0);
            const displayName = hasName ? leader.name : leader.titles;
            const displayRole = hasName
              ? leader.titles
              : "Pimpinan Fakultas Hukum UPB";
            const slug = createLocalFacultySlug(leader.name, leader.titles);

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
                  <Link href={`/dosen/${slug}`} className="block">
                    <div className="relative w-full aspect-[3/4] bg-[#FAF7F2] border-b border-[#E4E1DB] overflow-hidden">
                      <Image
                        src={leader.profileImage || "/images/jajaran/dekan.jpg"}
                        alt={displayName}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover object-top group-hover:scale-103 transition-transform duration-500"
                      />
                    </div>
                  </Link>

                  <div className="p-5">
                    <span className="inline-block text-[10px] font-bold text-[#C28D39] uppercase tracking-wider mb-1.5">
                      {leader.nip && leader.nip !== "-"
                        ? `NIP. ${leader.nip}`
                        : "STRUKTURAL FAKULTAS"}
                    </span>
                    <Link href={`/dosen/${slug}`} className="block">
                      <h3 className="font-serif text-lg font-semibold text-[#181A18] group-hover:text-[#890C25] transition-colors leading-snug mb-1.5">
                        {displayName}
                      </h3>
                    </Link>
                    <p className="text-xs font-medium text-[#544942] leading-snug line-clamp-2">
                      {displayRole}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-[#F4ECE1] flex items-center justify-between bg-[#FAF7F2]/60">
                  <Link
                    href={`/dosen/${slug}`}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#890C25] hover:text-[#6B081B]"
                  >
                    <span>Profil</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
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
