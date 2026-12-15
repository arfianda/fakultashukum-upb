"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";

export function UpbAreasOfStudy({ onOpenAdmission }: { onOpenAdmission?: () => void }) {
  const [activeArea, setActiveArea] = useState<{
    title: string;
    subtitle?: string;
    desc: string;
    subjects: string[];
    careers: string;
    image: string;
  } | null>(null);

  const areas = [
    {
      id: "pidana",
      title: "Pidana",
      subtitle: "HUKUM PIDANA",
      image: "/images/study-criminal.jpg",
      desc: "Mendalami teori pemidanaan kontemporer, peradilan pidana khusus (korupsi, siber, korporasi), teknik investigasi forensik, serta implementasi keadilan restoratif.",
      subjects: [
        "Hukum Pidana Khusus & Korupsi",
        "Kriminologi & Viktimologi Forensik",
        "Kemahiran Litigasi Peradilan Pidana",
        "Kapita Selekta Hukum Pidana Siber",
      ],
      careers: "Hakim Pidana, Jaksa Penuntut Umum, Advokat Litigasi Pidana, Analis Lembaga Pemasyarakatan & Komisi Yudisial.",
    },
    {
      id: "perdata",
      title: "Perdata",
      subtitle: "HUKUM PERDATA",
      image: "/images/study-constitutional.jpg",
      desc: "Fokus pada hukum perikatan dan perjanjian, hukum kebendaan dan jaminan, hukum waris dan keluarga, serta hukum acara dan penyelesaian sengketa perdata.",
      subjects: [
        "Hukum Perikatan & Perjanjian",
        "Hukum Benda, Jaminan & Agraria",
        "Hukum Keluarga & Waris",
        "Hukum Acara Perdata & Eksekusi Putusan",
      ],
      careers: "Hakim Perdata, Advokat & Konsultan Hukum Perdata, Notaris/PPAT, Mediator Sengketa Perdata.",
    },
    {
      id: "hukum-bisnis",
      title: "Hukum Bisnis",
      subtitle: "CORPORATE & COMMERCIAL LAW",
      image: "/images/study-business.jpg",
      desc: "Mempelajari struktur transaksi komersial industri koridor Cikarang-Bekasi, perancangan kontrak bisnis, hukum perseroan, kepailitan, dan transaksi digital.",
      subjects: [
        "Hukum Kontrak Komersial & Legal Drafting",
        "Hukum Perseroan & Kepailitan (PKPU)",
        "Regulasi Fintech, AI & Cyber Law",
        "Arbitrase & Penyelesaian Sengketa Bisnis",
      ],
      careers: "In-House Legal Counsel, Corporate Lawyer di Law Firm Komersial, Konsultan Pasar Modal, Arbiter Bisnis.",
    },
    {
      id: "hubungan-industrial",
      title: "Hubungan Industrial dan Hukum Ketenagakerjaan",
      subtitle: "INDUSTRIAL & LABOR LAW",
      image: "/images/feature-centers-legal.jpg",
      desc: "Menelaah regulasi hubungan kerja, perjanjian kerja bersama, jaminan sosial tenaga kerja, perlindungan buruh, serta penyelesaian perselisihan hubungan industrial (PHI).",
      subjects: [
        "Hukum Ketenagakerjaan & Perjanjian Kerja",
        "Penyelesaian Perselisihan Hubungan Industrial (PHI)",
        "Hukum Serikat Pekerja & Perjanjian Kerja Bersama",
        "Kepatuhan K3, Pengupahan & Jaminan Sosial",
      ],
      careers: "HR Legal & Industrial Relations Specialist, Mediator Hubungan Industrial, Advokat PHI, Konsultan Ketenagakerjaan.",
    },
  ];

  return (
    <section
      id="konsentrasi"
      className="relative bg-white text-[#181A18] py-16 lg:py-20 border-t border-b border-[#E4E1DB]"
      aria-label="Bidang Peminatan dan Konsentrasi Studi Hukum"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Unipix-inspired Asymmetric Split: Left Intro + Right 2x2 Photo Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Editorial Heading, Subtitle & Crimson Pill CTA */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#890C25] font-bold mb-2">
                <span className="w-2 h-2 rounded-full bg-[#890C25]" />
                <span>BIDANG KONSENTRASI AKADEMIK</span>
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-[#181A18] font-medium tracking-tight leading-[1.15]">
                Bidang Peminatan &amp; Konsentrasi
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#544942] leading-relaxed font-light">
              Empat rumpun konsentrasi keilmuan hukum yang dirancang untuk membekali mahasiswa Program Sarjana Hukum dengan kedalaman doktrin dan kemahiran praktik sesuai kebutuhan profesi hukum modern.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/akademik/peminatan"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md hover:shadow-lg group"
              >
                <span>Semua Konsentrasi</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/akademik/kurikulum"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-[#E4E1DB] hover:border-[#890C25] text-[#181A18] hover:text-[#890C25] text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <span>Kurikulum Lengkap</span>
              </Link>
            </div>
          </div>

          {/* Right Column: 2x2 Photographic Grid */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6">
              {areas.map((area) => (
                <div
                  key={area.id}
                  onClick={() => setActiveArea(area)}
                  className="relative aspect-[4/3] sm:aspect-[5/4] overflow-hidden group cursor-pointer border border-[#E4E1DB] hover:border-[#890C25]/60 transition-all duration-300 shadow-sm hover:shadow-xl rounded-2xl isolate"
                >
                  <Image
                    src={area.image}
                    alt={area.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 35vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#181A18]/95 via-[#181A18]/45 to-[#181A18]/15 group-hover:from-[#890C25]/95 group-hover:via-[#181A18]/50 transition-colors duration-500" />

                  <div className="absolute top-3.5 left-3.5">
                    <span className="text-[9px] uppercase tracking-widest font-bold px-2.5 py-1 bg-[#181A18]/70 text-[#EFE5D2] border border-white/15 backdrop-blur-xs rounded-full">
                      {area.subtitle}
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col justify-end">
                    <h3 className="font-serif text-lg sm:text-xl text-white font-medium leading-snug group-hover:text-[#EFE5D2] transition-colors mb-1.5">
                      {area.title}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#EFE5D2] group-hover:text-white transition-colors">
                      <span>Lihat Mata Kuliah &amp; Karir</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Detail Konsentrasi */}
      {activeArea && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs text-[#0D0D0D]"
        >
          <div className="bg-white max-w-xl w-full border border-[#E2D9C8] shadow-2xl p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto rounded-3xl">
            <button
              onClick={() => setActiveArea(null)}
              className="absolute top-6 right-6 p-2 text-[#544942] hover:text-[#0D0D0D] hover:bg-[#FAF7F2] rounded-full transition-colors"
              aria-label="Tutup detail konsentrasi"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-[10px] uppercase tracking-widest text-[#710912] font-bold block mb-1">
              {activeArea.subtitle}
            </span>
            <h3 className="font-serif text-2xl text-[#0D0D0D] font-normal mb-3">
              {activeArea.title}
            </h3>

            <p className="text-xs sm:text-sm text-[#544942] leading-relaxed mb-6 font-light">
              {activeArea.desc}
            </p>

            <div className="mb-6 p-4 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl">
              <p className="text-[11px] font-bold text-[#0D0D0D] uppercase tracking-wider mb-2.5">
                Mata Kuliah Keahlian Utama:
              </p>
              <ul className="space-y-2">
                {activeArea.subjects.map((sub, sIdx) => (
                  <li key={sIdx} className="flex items-start gap-2 text-xs text-[#544942]">
                    <Check className="w-3.5 h-3.5 text-[#710912] shrink-0 mt-0.5" />
                    <span>{sub}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-[#544942] mb-6">
              <strong className="text-[#0D0D0D] font-semibold">Prospek Karir Lulusan:</strong> {activeArea.careers}
            </p>

            <div className="flex gap-3">
              <a
                href="https://pelitabangsa.siakadcloud.com/spmbfront/jalur-seleksi?jenjang=S1&jalur=&unit=74201&status="
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setActiveArea(null)}
                className="flex-1 py-3 bg-[#710912] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#48060B] rounded-full transition-colors shadow-xs text-center inline-flex items-center justify-center"
              >
                Daftar S1 Hukum
              </a>
              <button
                onClick={() => setActiveArea(null)}
                className="px-6 py-3 border border-[#E2D9C8] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF7F2] rounded-full transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
