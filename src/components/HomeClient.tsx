"use client";

import React from "react";
import { Hero } from "@/components/Hero";
import { UpbNewsSection } from "@/components/UpbNewsSection";
import { UpbEventsSection } from "@/components/UpbEventsSection";
import { UpbAreasOfStudy } from "@/components/UpbAreasOfStudy";
import { UpbThreeFeatures } from "@/components/UpbThreeFeatures";
import { DeanCreed } from "@/components/DeanCreed";
import { HomeLeadershipTeaser } from "@/components/HomeLeadershipTeaser";
import { HomeAdmissionCta } from "@/components/HomeAdmissionCta";
import { UpbConnectWithUs } from "@/components/UpbConnectWithUs";
import { PostItem, EventItem, FacultyItem } from "@/data/initialData";
import type { LeadershipPeriodDTO } from "@/lib/leadershipService";
import { useAdmission } from "@/context/AdmissionContext";

export function HomeClient({
  posts,
  events,
  faculty,
  currentLeadershipPeriod,
}: {
  posts: PostItem[];
  events: EventItem[];
  faculty: FacultyItem[];
  currentLeadershipPeriod?: LeadershipPeriodDTO | null;
}) {
  const { openAdmission } = useAdmission();

  return (
    <>
      {/* 1. Hero: Monumental architectural poster */}
      <Hero onOpenAdmission={openAdmission} />

      {/* 2. Warta & Berita Fakultas (bg #FFFFFF) */}
      <UpbNewsSection posts={posts} className="bg-white" />

      {/* 3. Agenda Terdekat - 1 baris 3 item (bg #F6F5F2) */}
      <UpbEventsSection events={events} limit={3} className="bg-[#F6F5F2]" />

      {/* 4. Bidang Peminatan & Konsentrasi (bg #FFFFFF) */}
      <UpbAreasOfStudy onOpenAdmission={openAdmission} />

      {/* 5. Sorotan Fasilitas, Dosen & Pusat Studi (bg #F6F5F2) */}
      <UpbThreeFeatures onOpenAdmission={openAdmission} className="bg-[#F6F5F2]" />

      {/* 6. Kutipan Editorial & Integritas Akademik (bg #FFFFFF) */}
      <DeanCreed className="bg-white" />

      {/* 7. Jajaran Pimpinan Fakultas - Teaser 1 baris (bg #F6F5F2) */}
      <HomeLeadershipTeaser
        faculty={faculty}
        currentPeriod={currentLeadershipPeriod}
        className="bg-[#F6F5F2]"
      />

      {/* 8. Banner CTA Pendaftaran + Strip Komunitas Kampus sebelum Footer */}
      <HomeAdmissionCta onOpenAdmission={openAdmission} />
      <UpbConnectWithUs className="bg-[#F6F5F2]" />
    </>
  );
}
