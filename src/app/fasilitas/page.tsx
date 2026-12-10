import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { FasilitasClient, FacilityPublicItem } from "./FasilitasClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tur Kampus & Fasilitas Hukum | Fakultas Hukum UPB",
  description:
    "Eksplorasi ruang sidang peradilan semu (Moot Court), perpustakaan riset hukum, dan ruang mediasi Klinik Konsultasi Hukum Fakultas Hukum Universitas Pelita Bangsa.",
};

export default async function FasilitasPage() {
  let facilities: FacilityPublicItem[] = [];
  try {
    facilities = await prisma.facility.findMany({
      where: { isPublished: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
        imageUrl: true,
        location: true,
        capacity: true,
        order: true,
      },
    });
  } catch {
    facilities = [];
  }

  return <FasilitasClient facilities={facilities} />;
}
