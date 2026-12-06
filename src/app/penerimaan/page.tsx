import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage } from "@/components/layout/InfoPage";
import { AdmissionSectionWithContext } from "@/components/AdmissionAwareSections";
import { pagesData } from "@/data/pagesData";

const pageKey = "penerimaan";

export const metadata: Metadata = {
  title: `${pagesData[pageKey]?.title} | Fakultas Hukum UPB`,
  description: pagesData[pageKey]?.description,
};

export default function PenerimaanLandingPage() {
  const data = pagesData[pageKey];
  if (!data) notFound();
  const conciseData = {
    ...data,
    sections: [
      {
        title: "Pilihan Jalur Perkuliahan",
        content: [
          "Fakultas Hukum Universitas Pelita Bangsa menyediakan pilihan waktu perkuliahan yang fleksibel bagi lulusan sekolah menengah maupun kalangan profesional dan karyawan industri.",
        ],
        items: [
          {
            title: "Reguler Pagi (Kelas Pagi)",
            description: "Perkuliahan tatap muka penuh Senin–Jumat pagi dengan pembinaan intensif praktikum sidang semu.",
            badge: "Kelas Pagi",
            link: { label: "Detail Reguler Pagi", href: "/penerimaan/reguler-pagi" },
          },
          {
            title: "Reguler Malam",
            description: "Perkuliahan Senin–Jumat mulai 18.30 WIB bagi mahasiswa yang bekerja di siang hari.",
            badge: "Kelas Malam",
            link: { label: "Detail Reguler Malam", href: "/penerimaan/reguler-malam" },
          },
          {
            title: "Reguler Weekend",
            description: "Perkuliahan akhir pekan (Jumat, Sabtu, Minggu) bagi karyawan dan profesional industri.",
            badge: "Akhir Pekan",
            link: { label: "Detail Reguler Weekend", href: "/penerimaan/reguler-weekend" },
          },
          {
            title: "Jadwal & Persyaratan PMB",
            description: "Informasi lengkap gelombang pendaftaran, dokumen berkas, dan jadwal seleksi masuk.",
            badge: "Info PMB",
            link: { label: "Lihat Jadwal Gelombang", href: "/penerimaan/jadwal" },
          },
        ],
      },
    ],
  };
  return (
    <>
      <InfoPage data={conciseData} />
      <AdmissionSectionWithContext />
    </>
  );
}
