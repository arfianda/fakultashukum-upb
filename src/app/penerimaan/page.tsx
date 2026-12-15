import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage } from "@/components/layout/InfoPage";
import { AdmissionSectionWithContext } from "@/components/AdmissionAwareSections";
import { pagesData } from "@/data/pagesData";
import { PMB_HUKUM_URL } from "@/lib/constants";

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
        title: "Jalur Seleksi Resmi PMB UPB (S1 - Hukum)",
        content: [
          "Penerimaan Mahasiswa Baru Program Studi S1 Hukum Universitas Pelita Bangsa mengacu pada portal resmi SPMB siAkad Cloud UPB dengan pilihan sistem kuliah di Kampus Cikarang dan Kampus Bekasi.",
        ],
        items: [
          {
            title: "Seleksi Mandiri PTS — Reguler Pagi (Cikarang)",
            subtitle: "Formulir Rp500.000 • Gelombang 7",
            description:
              "Pendaftaran 14 Okt – 14 Des 2026 | Mulai kuliah 14 Sep 2026 | Jenjang D3, S1 | Sistem Kuliah: CIKARANG - Reguler Pagi.",
            badge: "Dibuka • Cikarang",
            link: { label: "Detail Reguler Pagi", href: "/penerimaan/reguler-pagi" },
          },
          {
            title: "Seleksi Mandiri PTS — Reguler Malam (Cikarang)",
            subtitle: "Formulir Rp500.000 • Gelombang 7",
            description:
              "Pendaftaran 14 Okt – 14 Des 2026 | Mulai kuliah 14 Sep 2026 | Jenjang D3, S1 | Sistem Kuliah: CIKARANG - Reguler Malam.",
            badge: "Dibuka • Cikarang",
            link: { label: "Detail Reguler Malam", href: "/penerimaan/reguler-malam" },
          },
          {
            title: "Seleksi Mandiri PTS — Reguler Akhir Pekan (Cikarang)",
            subtitle: "Formulir Rp500.000 • Gelombang 7",
            description:
              "Pendaftaran 14 Okt – 14 Des 2026 | Mulai kuliah 14 Sep 2026 | Jenjang D3, S1 | Sistem Kuliah: CIKARANG - Reguler Akhir Pekan.",
            badge: "Dibuka • Cikarang",
            link: { label: "Detail Reguler Akhir Pekan", href: "/penerimaan/reguler-weekend" },
          },
          {
            title: "Seleksi Mandiri PTS — Reguler Malam (Bekasi)",
            subtitle: "Formulir Rp500.000 • Gelombang 7",
            description:
              "Pendaftaran 14 Okt – 14 Des 2026 | Mulai kuliah 14 Sep 2026 | Jenjang S1 | Sistem Kuliah: BEKASI - Reguler Malam.",
            badge: "Dibuka • Bekasi",
            link: { label: "Detail Reguler Malam", href: "/penerimaan/reguler-malam" },
          },
          {
            title: "Seleksi Beasiswa (S1 Hukum)",
            subtitle: "Formulir Rp250.000",
            description:
              "Pendaftaran 1 Nov – 14 Des 2026 | Mulai kuliah 14 Sep 2026 | Jenjang S1 | Sistem Kuliah: BEKASI - Reguler Malam.",
            badge: "Dibuka • Beasiswa",
            link: { label: "Detail Seleksi Beasiswa", href: "/penerimaan/beasiswa" },
          },
          {
            title: "Jalur RPL (Transfer / Perolehan) & Jadwal PMB",
            subtitle: "Konversi SKS & Persyaratan",
            description:
              "Tersedia jalur Rekognisi Pembelajaran Lampau (RPL) untuk mahasiswa pindahan maupun pengakuan pengalaman kerja linier, serta informasi lengkap berkas PMB.",
            badge: "Info PMB & RPL",
            link: { label: "Daftar di Portal SPMB S1 Hukum", href: PMB_HUKUM_URL },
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
