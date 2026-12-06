import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage } from "@/components/layout/InfoPage";
import { AlumniSection } from "@/components/AlumniSection";
import { pagesData } from "@/data/pagesData";

const pageKey = "tentang-alumni";

export const metadata: Metadata = {
  title: `${pagesData[pageKey]?.title} | Fakultas Hukum UPB`,
  description: pagesData[pageKey]?.description,
};

export default function ProfilAlumniPage() {
  const data = pagesData[pageKey];
  if (!data) notFound();
  const conciseData = {
    ...data,
    sections: [
      {
        title: "Ikatan Keluarga Alumni (IKA FH UPB)",
        content: [
          "Ikatan Keluarga Alumni Fakultas Hukum Universitas Pelita Bangsa menjadi wadah kolaborasi profesional lintas angkatan bagi para sarjana hukum di dunia peradilan, firma advokat, dan korporasi industri.",
          "Melalui jejaring alumni, mahasiswa tingkat akhir juga mendapatkan akses mentoring karir, diskusi praktikum peradilan semu, serta informasi peluang magang dan rekrutmen hukum.",
        ],
      },
    ],
  };
  return (
    <>
      <InfoPage data={conciseData} />
      <AlumniSection />
    </>
  );
}
