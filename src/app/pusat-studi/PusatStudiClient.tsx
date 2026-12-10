"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Scale, BookOpen, UserCheck, ArrowRight } from "lucide-react";

export interface StudyCenterPublicItem {
  id: string;
  name: string;
  type: string;
  description: string;
  imageUrl: string;
  focusAreas: string;
  coordinator: string | null;
  ctaLabel: string | null;
  ctaLink: string | null;
  order: number;
}

function parseFocusAreas(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function PusatStudiClient({
  centers,
}: {
  centers: StudyCenterPublicItem[];
}) {
  const clinics = centers.filter((c) => c.type === "KLINIK");
  const studyCenters = centers.filter((c) => c.type !== "KLINIK");

  return (
    <div className="bg-[#F6F5F2] text-[#181A18]">
      {/* 1. Editorial Hero Section */}
      <section className="bg-white border-b border-[#E4E1DB] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#890C25] mb-3">
              <Scale className="w-3.5 h-3.5 text-[#C28D39]" />
              <span>PENGABDIAN &amp; RISET HUKUM &bull; FH UPB</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#181A18] tracking-tight leading-tight mb-5">
              Pusat Studi &amp; Klinik Bantuan Hukum
            </h1>
            <p className="text-sm sm:text-base text-[#544942] leading-relaxed font-light">
              Fakultas Hukum Universitas Pelita Bangsa mewadahi riset strategis
              regulasi industri serta pelayanan hukum{" "}
              <em className="italic">pro-bono</em> bagi masyarakat pencari
              keadilan di koridor Cikarang dan Bekasi di bawah supervisi dosen
              dan advokat terakreditasi.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Featured Section: Klinik & Bantuan Hukum (type === "KLINIK") */}
      {clinics.length > 0 && (
        <section className="py-12 sm:py-16 border-b border-[#E4E1DB]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-widest text-[#890C25] mb-1">
                  LAYANAN ADVOKASI PRO-BONO
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#181A18] font-normal">
                  Klinik &amp; Bantuan Hukum
                </h2>
              </div>
            </div>

            {clinics.map((clinic) => {
              const tags = parseFocusAreas(clinic.focusAreas);
              const targetHref =
                clinic.ctaLink || "/pusat-studi/klinik-bantuan-hukum";

              return (
                <motion.article
                  key={clinic.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.45 }}
                  className="bg-white border border-[#E4E1DB] border-l-4 border-l-[#890C25] grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
                >
                  <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:min-h-[320px] bg-[#FAF7F2]">
                    <Image
                      src={clinic.imageUrl || "/images/feature-centers-legal.jpg"}
                      alt={clinic.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                    <div>
                      <span className="inline-block px-3 py-1 mb-3 text-[10px] font-bold uppercase tracking-widest bg-[#890C25] text-white">
                        Klinik Bantuan Hukum
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl text-[#181A18] font-normal mb-3 leading-snug">
                        {clinic.name}
                      </h3>
                      <p className="text-sm sm:text-base text-[#544942] leading-relaxed font-light mb-5">
                        {clinic.description}
                      </p>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-6">
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-3 py-1 text-[11px] font-semibold bg-[#F6F5F2] border border-[#E4E1DB] text-[#544942]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-5 border-t border-[#E4E1DB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {clinic.coordinator ? (
                        <div className="inline-flex items-center gap-2 text-xs text-[#544942]">
                          <UserCheck className="w-4 h-4 text-[#890C25]" />
                          <span>
                            Koordinator:{" "}
                            <strong className="text-[#181A18]">
                              {clinic.coordinator}
                            </strong>
                          </span>
                        </div>
                      ) : (
                        <div />
                      )}

                      <Link
                        href={targetHref}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#890C25] hover:bg-[#5A0000] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                      >
                        <span>
                          {clinic.ctaLabel || "Ajukan Konsultasi KLBH"}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Grid Pusat Studi & Kajian (type === "PUSAT_STUDI") */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#890C25] mb-1">
              <BookOpen className="w-3.5 h-3.5 text-[#C28D39]" />
              <span>LEMBAGA KAJIAN STRATEGIS</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#181A18] font-normal">
              Pusat Studi &amp; Riset Hukum
            </h2>
          </div>

          {studyCenters.length === 0 ? (
            <div className="bg-white border border-[#E4E1DB] p-10 text-center">
              <p className="font-serif text-lg text-[#181A18] mb-1">
                Belum ada data pusat studi yang diterbitkan
              </p>
              <p className="text-xs sm:text-sm text-[#544942]">
                Informasi pusat studi dan kajian hukum akan tampil di sini.
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-8 ${
                studyCenters.length === 2
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {studyCenters.map((center, idx) => {
                const tags = parseFocusAreas(center.focusAreas);

                return (
                  <motion.article
                    key={center.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-20px" }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    className="bg-white border border-[#E4E1DB] border-t-2 border-t-[#890C25] flex flex-col justify-between group"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FAF7F2] border-b border-[#E4E1DB]">
                        <Image
                          src={center.imageUrl || "/images/study-business.jpg"}
                          alt={center.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                      </div>

                      <div className="p-6">
                        <span className="inline-block px-2.5 py-0.5 mb-2.5 text-[10px] font-bold uppercase tracking-widest bg-[#FAF7F2] text-[#890C25] border border-[#C28D39]/40">
                          Pusat Studi
                        </span>
                        <h3 className="font-serif text-xl font-normal text-[#181A18] group-hover:text-[#890C25] transition-colors mb-2.5 leading-snug">
                          {center.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#544942] leading-relaxed font-light mb-5">
                          {center.description}
                        </p>

                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-1 text-[10px] font-semibold bg-[#F6F5F2] border border-[#E4E1DB] text-[#544942]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {(center.coordinator || (center.ctaLabel && center.ctaLink)) && (
                      <div className="px-6 py-4 bg-[#FAF7F2]/70 border-t border-[#E4E1DB] flex flex-wrap items-center justify-between gap-3">
                        {center.coordinator && (
                          <div className="inline-flex items-center gap-1.5 text-xs text-[#544942]">
                            <UserCheck className="w-3.5 h-3.5 text-[#890C25]" />
                            <span>
                              Koordinator:{" "}
                              <strong className="text-[#181A18]">
                                {center.coordinator}
                              </strong>
                            </span>
                          </div>
                        )}
                        {center.ctaLabel && center.ctaLink && (
                          <Link
                            href={center.ctaLink}
                            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#890C25] hover:text-[#5A0000]"
                          >
                            <span>{center.ctaLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
