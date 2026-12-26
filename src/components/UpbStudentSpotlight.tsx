"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Play, X, Quote } from "lucide-react";

export function UpbStudentSpotlight() {
  const [activeStory, setActiveStory] = useState<{
    name: string;
    classYear: string;
    role: string;
    title: string;
    quote: string;
    image: string;
  } | null>(null);

  useEffect(() => {
    if (!activeStory) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveStory(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeStory]);

  const stories = [
    {
      id: "litigasi",
      name: "Tim Peradilan Semu FH UPB",
      classYear: "Program S1",
      role: "Praktik Litigasi & Moot Court",
      title: "Praktik Kemahiran Litigasi di Ruang Sidang Semu",
      quote:
        "Mahasiswa berlatih langsung bersidang, menyusun dokumen perkara, dan menyampaikan argumentasi yuridis di laboratorium peradilan semu sebelum terjun ke praktik hukum.",
      image: "/images/student-view-1.jpg",
    },
    {
      id: "karyawan",
      name: "Mahasiswa Kelas Karyawan",
      classYear: "Program S1",
      role: "Reguler Malam & Akhir Pekan",
      title: "Fleksibilitas Pendidikan Hukum bagi Pekerja Profesional",
      quote:
        "Program kelas karyawan FH UPB dirancang dengan jadwal malam dan akhir pekan bagi pekerja di kawasan industri Cikarang-Bekasi yang menempuh gelar Sarjana Hukum.",
      image: "/images/student-view-2.jpg",
    },
  ];

  return (
    <section id="kehidupan-mahasiswa" className="relative border-t border-[#E2D9C8] py-16 lg:py-20 overflow-hidden" aria-label="Suara Mahasiswa dan Sorotan Video">
      {/* Scroll anchor target */}
      <div id="mahasiswa-spotlight" className="absolute -top-24 left-0 pointer-events-none" aria-hidden="true" />

      {/* Background container offset block (Direct match to Desain Referensi dark blue block) */}
      <div className="absolute inset-y-0 left-0 w-full lg:w-4/5 bg-gradient-to-r from-[#3A0000] via-[#480000] to-[#48060B] z-0" />
      <div className="absolute inset-0 dotted-matrix-bg opacity-15 pointer-events-none z-0" aria-hidden="true" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {stories.map((story) => (
            <div
              key={story.id}
              onClick={() => setActiveStory(story)}
              className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden group cursor-pointer border border-white/20 shadow-2xl"
            >
              {/* Student Portrait Image */}
              <Image
                src={story.image}
                alt={story.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover group-hover:scale-104 transition-transform duration-700"
              />

              {/* Dark Vignette Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20 group-hover:from-[#48060B]/85 transition-colors" />

              {/* Center Circular Play Button (Direct match to Desain Referensi) */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#710912]/90 border-2 border-white flex items-center justify-center text-white shadow-xl group-hover:scale-110 group-hover:bg-[#C28D39] transition-all">
                  <Play className="w-6 h-6 fill-white translate-x-0.5" />
                </div>
              </div>

              {/* Subtitle & Title at the bottom */}
              <div className="absolute inset-x-0 bottom-0 p-6">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#EFE5D2] block mb-1">
                  VIDEO &bull; SUARA MAHASISWA
                </span>
                <h3 className="font-serif text-lg sm:text-xl font-normal text-white group-hover:text-[#EFE5D2] transition-colors leading-snug">
                  {story.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Video / Testimonial Story Modal */}
      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveStory(null);
          }}
        >
          <div className="bg-white max-w-xl w-full border border-[#E2D9C8] shadow-2xl p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setActiveStory(null)}
              className="absolute top-6 right-6 p-2 text-[#544942] hover:text-[#0D0D0D] hover:bg-[#FAF7F2]"
              aria-label="Tutup cerita mahasiswa"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-[10px] uppercase tracking-widest text-[#710912] font-bold block mb-1">
              PROFIL ALUMNI &amp; MAHASISWA &bull; {activeStory.classYear}
            </span>
            <h3 className="font-serif text-2xl text-[#0D0D0D] font-normal mb-1">
              {activeStory.name}, {activeStory.classYear}
            </h3>
            <p className="text-xs text-[#C28D39] font-semibold mb-4">
              {activeStory.role}
            </p>

            <div className="relative aspect-[16/9] w-full mb-6 border border-[#E2D9C8] overflow-hidden">
              <Image src={activeStory.image} alt={activeStory.name} fill className="object-cover" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-[#710912] border-2 border-white flex items-center justify-center text-white">
                  <Play className="w-6 h-6 fill-white translate-x-0.5" />
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#FAF7F2] border-l-4 border-[#710912] mb-6">
              <Quote className="w-5 h-5 text-[#710912] mb-2 opacity-50" />
              <p className="font-serif text-sm sm:text-base text-[#0D0D0D] italic leading-relaxed">
                &ldquo;{activeStory.quote}&rdquo;
              </p>
            </div>

            <button
              onClick={() => setActiveStory(null)}
              className="w-full py-3 bg-[#710912] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#48060B]"
            >
              Tutup Video
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
