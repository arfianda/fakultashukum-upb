"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Users,
  ZoomIn,
  X,
  ArrowRight,
  Building2,
} from "lucide-react";

export interface FacilityPublicItem {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  location: string | null;
  capacity: string | null;
  order: number;
}

export function FasilitasClient({
  facilities,
}: {
  facilities: FacilityPublicItem[];
}) {
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [lightboxItem, setLightboxItem] = useState<FacilityPublicItem | null>(
    null
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(facilities.map((f) => f.category).filter(Boolean))
    );
    return ["Semua", ...unique];
  }, [facilities]);

  const filteredFacilities = useMemo(() => {
    if (activeCategory === "Semua") return facilities;
    return facilities.filter((f) => f.category === activeCategory);
  }, [facilities, activeCategory]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxItem]);

  return (
    <div className="bg-[#F6F5F2] text-[#181A18]">
      {/* 1. Editorial Hero Section */}
      <section className="bg-white border-b border-[#E4E1DB] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#890C25] mb-3">
              <Building2 className="w-3.5 h-3.5 text-[#C28D39]" />
              <span>EKSPLORASI KAMPUS &bull; FAKULTAS HUKUM UPB</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#181A18] tracking-tight leading-tight mb-5">
              Tur Kampus &amp; Fasilitas Hukum
            </h1>
            <p className="text-sm sm:text-base text-[#544942] leading-relaxed font-light">
              Fakultas Hukum Universitas Pelita Bangsa berlokasi strategis di{" "}
              <strong className="font-medium text-[#181A18]">
                Jl. Inspeksi Kalimalang, Cikarang Pusat
              </strong>
              , terintegrasi dengan pusat denyut ekonomi dan koridor industri
              terbesar di Asia Tenggara. Jelajahi infrastruktur pembelajaran
              hukum modern yang dirancang untuk mengasah kemahiran praktik
              peradilan dan riset yurisprudensi.
            </p>
          </div>

          {/* 2. Interactive Category Filter */}
          {categories.length > 1 && (
            <div
              role="tablist"
              aria-label="Filter Kategori Fasilitas"
              className="mt-8 pt-6 border-t border-[#E4E1DB] flex flex-wrap items-center gap-2"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#890C25] text-white border-[#890C25]"
                        : "bg-[#F6F5F2] text-[#544942] border-[#E4E1DB] hover:border-[#890C25] hover:text-[#890C25]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. Alternating Zig-Zag Facilities List */}
      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-20">
          {filteredFacilities.length === 0 ? (
            <div className="bg-white border border-[#E4E1DB] p-10 text-center">
              <p className="font-serif text-lg text-[#181A18] mb-1">
                Belum ada data fasilitas untuk kategori ini
              </p>
              <p className="text-xs sm:text-sm text-[#544942]">
                Silakan pilih kategori lain atau periksa kembali nanti.
              </p>
            </div>
          ) : (
            filteredFacilities.map((item, idx) => {
              const isReversed = idx % 2 === 1;

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-white border border-[#E4E1DB] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                >
                  {/* 16:9 Photo with Lightbox Trigger */}
                  <div
                    className={`lg:col-span-6 ${
                      isReversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="relative block w-full aspect-[16/9] overflow-hidden border border-[#E4E1DB] bg-[#FAF7F2] group cursor-zoom-in text-left"
                      aria-label={`Perbesar foto ${item.name}`}
                    >
                      <Image
                        src={item.imageUrl || "/images/feature-tour-mootcourt.jpg"}
                        alt={item.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover group-hover:scale-103 transition-transform duration-500"
                      />
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#181A18]/80 text-white text-[11px] font-semibold tracking-wider uppercase opacity-90 group-hover:bg-[#890C25] transition-colors">
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>Perbesar</span>
                      </span>
                    </button>
                  </div>

                  {/* Editorial Content */}
                  <div
                    className={`lg:col-span-6 ${
                      isReversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <span className="inline-block px-3 py-1 mb-3 text-[10px] font-bold uppercase tracking-widest bg-[#FAF7F2] text-[#890C25] border border-[#C28D39]/50">
                      {item.category}
                    </span>

                    <h2 className="font-serif text-2xl sm:text-3xl text-[#181A18] font-normal leading-snug mb-4">
                      {item.name}
                    </h2>

                    <p className="text-sm sm:text-base text-[#544942] leading-relaxed font-light mb-6">
                      {item.description}
                    </p>

                    {(item.location || item.capacity) && (
                      <div className="pt-4 border-t border-[#E4E1DB] flex flex-wrap items-center gap-6 text-xs text-[#544942]">
                        {item.location && (
                          <div className="inline-flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-[#890C25] shrink-0" />
                            <span>
                              <strong className="text-[#181A18]">Lokasi:</strong>{" "}
                              {item.location}
                            </span>
                          </div>
                        )}
                        {item.capacity && (
                          <div className="inline-flex items-center gap-2">
                            <Users className="w-4 h-4 text-[#890C25] shrink-0" />
                            <span>
                              <strong className="text-[#181A18]">
                                Kapasitas:
                              </strong>{" "}
                              {item.capacity}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })
          )}
        </div>
      </section>

      {/* 4. Bottom Maroon CTA Banner */}
      <section className="bg-[#5A0000] text-white border-t border-[#890C25] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="block text-[11px] font-bold uppercase tracking-widest text-[#E8D8B0] mb-2">
              KUNJUNGAN KAMPUS &amp; PENERIMAAN MAHASISWA BARU
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white mb-2">
              Ingin Melihat Fasilitas Kami Secara Langsung?
            </h2>
            <p className="text-xs sm:text-sm text-[#EFE5D2]/85 font-light leading-relaxed">
              Jadwalkan kunjungan ke Fakultas Hukum Universitas Pelita Bangsa di
              Cikarang Pusat atau lanjutkan pendaftaran mahasiswa baru secara
              daring.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://pelitabangsa.siakadcloud.com/spmbfront/jalur-seleksi"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white hover:bg-[#EFE5D2] text-[#5A0000] text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <span>DAFTAR KUNJUNGAN KAMPUS &amp; PMB</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/kontak"
              className="inline-flex items-center gap-2 px-5 py-3.5 border border-white/30 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <span>Hubungi Sekretariat</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.name}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxItem(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 max-w-4xl w-full bg-white border border-[#E4E1DB] shadow-2xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 z-20 p-2 bg-[#181A18]/80 hover:bg-[#890C25] text-white transition-colors cursor-pointer"
                aria-label="Tutup pratinjau foto"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative aspect-[16/9] w-full bg-[#181A18]">
                <Image
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.name}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>
              <div className="p-5 bg-white border-t border-[#E4E1DB] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#890C25]">
                    {lightboxItem.category}
                  </span>
                  <h3 className="font-serif text-lg text-[#181A18]">
                    {lightboxItem.name}
                  </h3>
                </div>
                {lightboxItem.location && (
                  <span className="text-xs text-[#544942] inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#890C25]" />
                    {lightboxItem.location}
                  </span>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
