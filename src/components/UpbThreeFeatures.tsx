"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, X } from "lucide-react";

export function UpbThreeFeatures({
  onOpenAdmission,
  className = "",
}: {
  onOpenAdmission?: () => void;
  className?: string;
}) {
  const [modalType, setModalType] = useState<"tour" | "centers" | null>(null);

  const features = [
    {
      id: "tour",
      title: "Tur Kampus & Fasilitas",
      desc: "Jelajahi ruang sidang peradilan semu (Moot Court) modern berstandar Mahkamah Agung, perpustakaan riset hukum terlengkap, dan ruang mediasi sengketa.",
      image: "/images/feature-tour-mootcourt.jpg",
      actionText: "IKUTI TUR KAMPUS",
      onClick: () => setModalType("tour"),
    },
    {
      id: "faculty",
      title: "Tenaga Pengajar",
      desc: "Belajar langsung dari para Hakim Agung, Dewan Guru Besar, dan praktisi advokat terkemuka yang aktif membentuk yurisprudensi dan arah kebijakan hukum nasional.",
      image: "/images/feature-faculty-team.jpg",
      actionText: "DIREKTORI DOSEN",
      href: "/dosen",
    },
    {
      id: "centers",
      title: "Pusat Studi & Klinik Hukum",
      desc: "Wadah advokasi pro-bono bagi masyarakat pencari keadilan serta pusat riset regulasi bisnis kawasan industri di bawah supervisi advokat terakreditasi.",
      image: "/images/feature-centers-legal.jpg",
      actionText: "PELAJARI PROGRAM",
      onClick: () => setModalType("centers"),
    },
  ];

  return (
    <section
      id="fasilitas"
      className={`py-16 lg:py-20 relative ${className}`}
      aria-label="Sorotan Kampus dan Program"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      {/* Scroll anchor targets for legacy and secondary navigation */}
      <div id="pusat-studi" className="absolute -top-24 left-0 pointer-events-none" aria-hidden="true" />
      <div id="laboratorium" className="absolute -top-24 left-0 pointer-events-none" aria-hidden="true" />

      {/* 3 Editorial Cards side-by-side with UPB Dotted Matrix accent header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((item) => (
          <div key={item.id} className="relative flex flex-col justify-between group">
            {/* UPB Signature Dotted Matrix Motif floating above the card */}
            <div className="w-20 h-4 dotted-matrix-bg opacity-60 mb-2" aria-hidden="true" />

            <div>
              {/* Card Image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden mb-6 bg-[#FAF7F2] border border-[#E2D9C8]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-103 transition-transform duration-500"
                />
              </div>

              {/* Title */}
              <h3 className="font-serif text-2xl font-normal text-[#0D0D0D] group-hover:text-[#710912] transition-colors mb-3 leading-snug">
                {item.title}
              </h3>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#544942] leading-relaxed mb-6 font-light">
                {item.desc}
              </p>
            </div>

            {/* Solid Dark Maroon Button (Direct match to Desain Referensi) */}
            <div>
              {item.href ? (
                <Link
                  href={item.href}
                  className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3 bg-[#710912] hover:bg-[#48060B] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>{item.actionText}</span>
                  <ChevronRight className="w-4 h-4 ml-1 text-[#EFE5D2]" />
                </Link>
              ) : (
                <button
                  onClick={item.onClick}
                  className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3 bg-[#710912] hover:bg-[#48060B] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>{item.actionText}</span>
                  <ChevronRight className="w-4 h-4 ml-1 text-[#EFE5D2]" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Tour & Centers Modal */}
      {modalType && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
        >
          <div className="bg-white max-w-lg w-full border border-[#E2D9C8] shadow-2xl p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalType(null)}
              className="absolute top-6 right-6 p-2 text-[#544942] hover:text-[#0D0D0D] hover:bg-[#FAF7F2]"
              aria-label="Tutup jendela informasi"
            >
              <X className="w-5 h-5" />
            </button>

            {modalType === "tour" ? (
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#710912] font-bold block mb-1">
                  EKSPLORASI KAMPUS
                </span>
                <h3 className="font-serif text-2xl text-[#0D0D0D] mb-3">
                  Tur Kampus &amp; Fasilitas Hukum
                </h3>
                <div className="relative aspect-[16/9] w-full mb-4 border border-[#E2D9C8]">
                  <Image src="/images/feature-tour-mootcourt.jpg" alt="Fasilitas Kampus" fill className="object-cover" />
                </div>
                <p className="text-xs sm:text-sm text-[#544942] leading-relaxed mb-4 font-light">
                  Fakultas Hukum Universitas Pelita Bangsa berlokasi strategis di Jl. Inspeksi Kalimalang, Cikarang Pusat, terintegrasi dengan pusat denyut ekonomi dan koridor industri terbesar di Asia Tenggara. Fasilitas mencakup:
                </p>
                <ul className="text-xs text-[#544942] space-y-2 mb-6 list-disc list-inside">
                  <li><strong>Laboratorium Moot Court:</strong> Tata letak persidangan resmi lengkap dengan majelis hakim, jaksa, dan panitera elektronik.</li>
                  <li><strong>Perpustakaan Riset Hukum:</strong> Ribuan koleksi yurisprudensi MA/MK dan akses jurnal internasional terindeks.</li>
                  <li><strong>Klinik Konsultasi Hukum:</strong> Ruang mediasi sengketa perdata dan advokasi masyarakat.</li>
                </ul>
                <a
                  href="https://pelitabangsa.siakadcloud.com/spmbfront/jalur-seleksi"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setModalType(null)}
                  className="block text-center w-full py-3 bg-[#710912] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#48060B]"
                >
                  Daftar Kunjungan Kampus &amp; PMB
                </a>
              </div>
            ) : (
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#710912] font-bold block mb-1">
                  PENGABDIAN &amp; RISET
                </span>
                <h3 className="font-serif text-2xl text-[#0D0D0D] mb-3">
                  Pusat Studi &amp; Klinik Bantuan Hukum
                </h3>
                <div className="relative aspect-[16/9] w-full mb-4 border border-[#E2D9C8]">
                  <Image src="/images/feature-centers-legal.jpg" alt="Pusat Studi" fill className="object-cover" />
                </div>
                <p className="text-xs sm:text-sm text-[#544942] leading-relaxed mb-4 font-light">
                  Pusat Studi Hukum UPB mewadahi riset strategis dan pelayanan pro-bono masyarakat:
                </p>
                <ul className="text-xs text-[#544942] space-y-2 mb-6 list-disc list-inside">
                  <li><strong>Pusat Bantuan Hukum (PBH UPB):</strong> Pendampingan hukum cuma-cuma bagi warga kurang mampu.</li>
                  <li><strong>Pusat Studi Hukum Bisnis &amp; Industri:</strong> Kajian regulasi ketenagakerjaan, investasi, dan kontrak manufaktur.</li>
                  <li><strong>Pusat Kajian Konstitusi &amp; HAM:</strong> Diseminasi wacana demokrasi dan analisis putusan peradilan.</li>
                </ul>
                <button
                  onClick={() => setModalType(null)}
                  className="w-full py-3 bg-[#710912] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#48060B]"
                >
                  Selesai
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </section>
  );
}
