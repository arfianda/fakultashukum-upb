import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage } from "@/components/layout/InfoPage";
import { HistorySection } from "@/components/HistorySection";
import { pagesData } from "@/data/pagesData";

const pageKey = "tentang";

export const metadata: Metadata = {
  title: `${pagesData[pageKey]?.title} | Fakultas Hukum UPB`,
  description: pagesData[pageKey]?.description,
};

export default function TentangLandingPage() {
  const data = pagesData[pageKey];
  if (!data) notFound();
  const filteredData = {
    ...data,
    sections: data.sections.filter((s) => !s.title.startsWith("Sejarah")),
  };
  return (
    <>
      <InfoPage data={filteredData} />
      <HistorySection />
    </>
  );
}
