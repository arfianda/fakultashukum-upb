import React from "react";
import { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";
import { HistorySection } from "@/components/HistorySection";
import { pagesData, type InfoPageData } from "@/data/pagesData";
import { getAboutPageData } from "@/lib/profileService";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getAboutPageData();
  return {
    title: `${profile.heroTitle} | Fakultas Hukum UPB`,
    description: profile.heroSubtitle,
  };
}

export default async function TentangLandingPage() {
  const { profile, missions, milestones } = await getAboutPageData();
  const staticTentang = pagesData.tentang;

  const deanParagraphs = profile.deanMessageBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const pageData: InfoPageData = {
    slug: "tentang",
    title: profile.heroTitle,
    kicker: profile.heroEyebrow,
    description: profile.heroSubtitle,
    breadcrumbs: [{ label: "Tentang" }],
    parentSectionTitle: staticTentang?.parentSectionTitle || "Tentang Fakultas",
    siblings: staticTentang?.siblings || [],
    sections: [
      {
        title: profile.deanMessageTitle,
        content: deanParagraphs.length > 0 ? deanParagraphs : [profile.deanMessageBody],
        callout: {
          title: profile.deanSignatureName,
          text: profile.deanSignatureRole,
        },
      },
      {
        title: "Visi & Misi Fakultas Hukum",
        content: [profile.visionText],
        items: missions.map((m) => ({
          title: m.title,
          description: m.description,
          badge: m.code,
        })),
      },
    ],
    cta: staticTentang?.cta,
  };

  return (
    <>
      <InfoPage
        data={pageData}
        contactPhone={profile.contactPhone}
        contactWhatsappUrl={profile.contactWhatsappUrl}
      />
      <HistorySection
        header={{
          kicker: "SEJARAH & TONGGAK KEPEMIMPINAN",
          title: profile.historyTitle,
          subtitle: profile.historySubtitle,
          intro: profile.historyIntroBox,
        }}
        milestones={milestones}
      />
    </>
  );
}
