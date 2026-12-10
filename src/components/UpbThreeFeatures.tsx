"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function UpbThreeFeatures({
  onOpenAdmission,
  className = "",
}: {
  onOpenAdmission?: () => void;
  className?: string;
}) {
  void onOpenAdmission;

  const features = [
    {
      id: "tour",
      title: "Tur Kampus & Fasilitas",
      desc: "Jelajahi ruang sidang peradilan semu (Moot Court) modern berstandar Mahkamah Agung, perpustakaan riset hukum terlengkap, dan ruang mediasi sengketa.",
      image: "/images/feature-tour-mootcourt.jpg",
      actionText: "IKUTI TUR KAMPUS",
      href: "/fasilitas",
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
      href: "/pusat-studi",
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
                <Link
                  href={item.href}
                  className="block relative aspect-[16/10] w-full overflow-hidden mb-6 bg-[#FAF7F2] border border-[#E2D9C8]"
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                </Link>

                {/* Title */}
                <h3 className="font-serif text-2xl font-normal text-[#0D0D0D] group-hover:text-[#710912] transition-colors mb-3 leading-snug">
                  {item.title}
                </h3>

                {/* Description */}
                <p className="text-xs sm:text-sm text-[#544942] leading-relaxed mb-6 font-light">
                  {item.desc}
                </p>
              </div>

              {/* Solid Dark Maroon Button */}
              <div>
                <Link
                  href={item.href}
                  className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3 bg-[#710912] hover:bg-[#48060B] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>{item.actionText}</span>
                  <ChevronRight className="w-4 h-4 ml-1 text-[#EFE5D2]" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
