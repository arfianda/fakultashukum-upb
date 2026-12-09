"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, History } from "lucide-react";
import { PREVIOUS_LEADERSHIP_PERIODS } from "@/data/leadershipPeriods";

interface LeadershipArchiveProps {
  className?: string;
}

export function LeadershipArchive({ className = "" }: LeadershipArchiveProps) {
  if (PREVIOUS_LEADERSHIP_PERIODS.length === 0) return null;

  return (
    <div className={`mt-12 pt-10 border-t border-[#D6D2C9] ${className}`}>
      {/* Archive Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#890C25] font-bold mb-1.5">
            <History className="w-3.5 h-3.5 text-[#C28D39]" />
            <span>ARSIP ESTAFET KEPEMIMPINAN &bull; 2019 – 2025</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl text-[#181A18] font-normal tracking-tight">
            Periode Kepengurusan Sebelumnya
          </h3>
        </div>

        <Link
          href="/tentang/sejarah-kepemimpinan"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#890C25] hover:text-[#6B081B] border-b border-[#890C25]/40 hover:border-[#C28D39] pb-0.5 transition-colors self-start sm:self-auto group"
        >
          <span>Lihat Sejarah Kepemimpinan</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Editorial Directory Rows */}
      <div className="bg-white border border-[#E4E1DB] divide-y divide-[#E4E1DB]">
        {PREVIOUS_LEADERSHIP_PERIODS.map((milestone) => {
          const Icon = milestone.icon;

          return (
            <div
              key={milestone.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 p-5 sm:p-6 border-l-2 border-l-transparent hover:border-l-[#890C25] hover:bg-[#FAF7F2]/80 transition-colors"
            >
              {/* Left Column: Period & Phase */}
              <div className="md:col-span-4 flex items-start gap-3">
                <div
                  className="w-9 h-9 shrink-0 border border-[#E4E1DB] bg-[#FAF7F2] flex items-center justify-center text-[#890C25]"
                  aria-hidden="true"
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-[#C28D39] mb-0.5">
                    {milestone.badge}
                  </span>
                  <p className="font-serif text-lg font-semibold text-[#181A18] leading-snug">
                    {milestone.period}
                  </p>
                </div>
              </div>

              {/* Middle/Right Column: Context + Leaders */}
              <div className="md:col-span-8 flex flex-col justify-center gap-3">
                <p className="text-xs sm:text-sm font-medium text-[#544942] leading-snug">
                  {milestone.title}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  {milestone.leaders.map((leader, idx) => (
                    <div
                      key={`${milestone.id}-${idx}`}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FAF7F2] border border-[#E4E1DB]"
                    >
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          leader.role === "Dekan"
                            ? "bg-[#890C25] text-white"
                            : leader.role === "Wakil Dekan"
                            ? "bg-[#1E293B] text-white"
                            : "bg-[#EFE5D2] text-[#890C25]"
                        }`}
                      >
                        {leader.role}
                      </span>
                      <span className="text-xs font-semibold text-[#181A18]">
                        {leader.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
