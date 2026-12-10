import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  PusatStudiClient,
  StudyCenterPublicItem,
} from "./PusatStudiClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pusat Studi & Klinik Bantuan Hukum | Fakultas Hukum UPB",
  description:
    "Pusat riset strategis hukum bisnis, kajian konstitusi dan HAM, serta layanan advokasi pro-bono Klinik Bantuan Hukum Fakultas Hukum Universitas Pelita Bangsa.",
};

export default async function PusatStudiLandingPage() {
  let centers: StudyCenterPublicItem[] = [];
  try {
    centers = await prisma.studyCenter.findMany({
      where: { isPublished: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        type: true,
        description: true,
        imageUrl: true,
        focusAreas: true,
        coordinator: true,
        ctaLabel: true,
        ctaLink: true,
        order: true,
      },
    });
  } catch {
    centers = [];
  }

  return <PusatStudiClient centers={centers} />;
}
