"use client";

import React from "react";
import Image from "next/image";
import { MessageCircle } from "lucide-react";

// Official FH UPB WhatsApp Admin URL (matches profileService.ts & pagesData.ts)
const WHATSAPP_ADMIN_URL = "https://wa.me/6281290008801";

export function UpbConnectWithUs({
  className = "bg-[#F6F5F2]",
  whatsappUrl,
}: {
  className?: string;
  whatsappUrl?: string;
}) {
  const resolvedWhatsappUrl = whatsappUrl?.trim() || WHATSAPP_ADMIN_URL;

  const photos = [
    {
      id: 1,
      image: "/images/social-1.jpg",
      caption: "Seminar Fakultas Hukum membahas transformasi hubungan industrial di era digital.",
    },
    {
      id: 2,
      image: "/images/social-2.jpg",
      caption: "Suasana khidmat prosesi Wisuda Universitas Pelita Bangsa bersama seluruh sivitas akademika.",
    },
    {
      id: 3,
      image: "/images/social-3.jpg",
      caption: "Wisudawan dan wisudawati Fakultas Hukum Universitas Pelita Bangsa saat prosesi kelulusan.",
    },
  ];

  return (
    <section
      id="komunitas"
      className={`relative py-12 lg:py-16 border-t border-[#E2D9C8] overflow-hidden ${className}`}
      aria-label="Galeri Kampus dan Layanan WhatsApp Admin"
    >
      {/* Subtle UPB Editorial Dotted Matrix Backdrop */}
      <div className="absolute inset-0 dotted-matrix-bg opacity-30 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Serif Section Heading */}
        <div className="text-center mb-10">
          <div className="w-16 h-3 mx-auto dotted-matrix-bg opacity-70 mb-2" aria-hidden="true" />
          <h2 className="font-serif text-3xl sm:text-4xl text-[#0D0D0D] font-normal tracking-tight">
            Terhubung Dengan Kami
          </h2>
        </div>

        {/* Balanced 3-Column Campus Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-10">
          {photos.map((item) => (
            <div
              key={item.id}
              className="relative aspect-square overflow-hidden bg-white border border-[#E2D9C8] shadow-sm group hover:border-[#890C25] transition-colors"
            >
              <Image
                src={item.image}
                alt={item.caption}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-104 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex items-end">
                <p className="text-[11px] text-white leading-relaxed font-light">
                  {item.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Centered WhatsApp Admin CTA */}
        <div className="flex flex-col items-center justify-center text-center gap-3.5 pt-8 border-t border-[#E2D9C8] max-w-5xl mx-auto">
          <p className="text-xs sm:text-sm text-[#544942] font-normal">
            Ada pertanyaan seputar akademik atau pendaftaran?
          </p>
          <a
            href={resolvedWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#890C25] hover:bg-[#6B081B] text-white text-xs sm:text-[13px] font-semibold tracking-[0.02em] rounded-full transition-all duration-200 shadow-xs hover:shadow-md active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25] focus-visible:ring-offset-2"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Hubungi WhatsApp Admin</span>
          </a>
        </div>
      </div>
    </section>
  );
}
