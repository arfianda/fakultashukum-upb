"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, GraduationCap } from "lucide-react";

export function HomeAdmissionCta({
  onOpenAdmission,
}: {
  onOpenAdmission?: () => void;
}) {
  return (
    <section
      id="pendaftaran"
      className="relative bg-[#890C25] text-white py-16 lg:py-20 overflow-hidden border-t border-[#6B081B]"
      aria-label="Penerimaan Mahasiswa Baru Fakultas Hukum UPB"
    >
      {/* Subtle Architectural Gold Dotted Matrix Accent */}
      <div
        className="absolute inset-0 dotted-matrix-subtle opacity-20 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#6B081B]/70 via-transparent to-[#4A0513]/70 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-30px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#C28D39]/50 text-[#EFE5D2] text-[11px] font-bold uppercase tracking-widest mb-5">
            <GraduationCap className="w-3.5 h-3.5 text-[#C28D39]" />
            <span>PENERIMAAN MAHASISWA BARU &bull; 2026/2027</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-white mb-4 text-balance">
            Wujudkan Langkah Anda Menjadi Yuris Berintegritas
          </h2>

          <p className="text-sm sm:text-base text-[#EFE5D2]/90 font-light max-w-2xl mx-auto leading-relaxed mb-8">
            Bergabunglah bersama Program Sarjana Hukum (S.H.) Reguler Pagi, Malam, maupun Akhir Pekan dengan kurikulum litigasi modern dan skema beasiswa prestasi.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={onOpenAdmission}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#C28D39] hover:bg-[#b07d2c] text-[#181A18] text-xs sm:text-sm font-bold uppercase tracking-wider transition-all shadow-lg hover:shadow-xl cursor-pointer group"
            >
              <span>Daftar Sekarang (SPMB)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <Link
              href="/penerimaan"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-all"
            >
              <span>Info Biaya &amp; Beasiswa</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
