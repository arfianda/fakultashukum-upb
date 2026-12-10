import React from "react";
import { requireAuthenticatedUser, ROLE_LABELS } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import {
  getAdminDashboardSummary,
  toJakartaDateIso,
  formatJakartaTime,
} from "@/lib/admin-dashboard";
import { getAllLeadershipPeriods } from "@/lib/leadershipService";
import { applyActiveLeadershipToFaculty } from "@/lib/leadershipSync";
import { getAboutPageData } from "@/lib/profileService";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import {
  PostItem,
  EventItem,
  FacultyItem,
  KlbhCaseItem,
} from "@/data/initialData";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  // Sementara: seluruh pengguna terautentikasi dapat mengakses dashboard Lintas Hukum
  const user = await requireAuthenticatedUser();

  const [
    dashboardSummary,
    dbPostsRaw,
    dbEventsRaw,
    dbFacultyRaw,
    dbKlbhRaw,
    leadershipPeriods,
    aboutData,
    dbFacilitiesRaw,
    dbStudyCentersRaw,
  ] = await Promise.all([
    getAdminDashboardSummary(),
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    }),
    prisma.event.findMany({
      orderBy: { eventDate: "asc" },
    }),
    prisma.faculty.findMany({
      orderBy: { displayOrder: "asc" },
    }),
    prisma.klbhCase.findMany({
      orderBy: [{ filingDate: "desc" }, { createdAt: "desc" }],
    }),
    getAllLeadershipPeriods(),
    getAboutPageData(),
    prisma.facility.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
    prisma.studyCenter.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const dbPosts: PostItem[] = dbPostsRaw.map((p) => {
    const plain = p.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const excerpt = plain.length > 160 ? plain.slice(0, 160) + "..." : plain;
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt,
      content: p.content,
      category: "Berita Fakultas",
      author: p.author?.name || "Admin FH UPB",
      authorRole: ROLE_LABELS[p.author?.role || "ADMIN"] || "Administrator",
      publishedAt: (p.publishedAt || p.createdAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      readTime: `${Math.max(1, Math.ceil(plain.split(" ").length / 180))} menit baca`,
      coverImage: p.coverImage || "/images/hero-library.jpg",
      status: p.status as PostItem["status"],
    };
  });

  const dbEvents: EventItem[] = dbEventsRaw.map((e) => {
    const eventDateObj = new Date(e.eventDate);
    return {
      id: e.id,
      title: e.title,
      slug: e.slug,
      description: e.description,
      eventDate: eventDateObj.toLocaleDateString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      isoDate: toJakartaDateIso(eventDateObj),
      time: formatJakartaTime(eventDateObj),
      location: e.location,
      speaker: e.speaker || "Narasumber Pakar Hukum",
      speakerRole: "Akademisi / Praktisi Hukum",
      badge: "Agenda Fakultas",
      status: e.status as EventItem["status"],
    };
  });

  const dbFacultyRawMapped: FacultyItem[] = dbFacultyRaw.map((f) => ({
    id: f.id,
    name: f.name,
    titles: f.titles,
    nip: f.nip || "",
    nidn: f.nidn,
    functionalRank: f.functionalRank,
    employmentType: f.employmentType,
    academicNote: f.academicNote,
    specialization: f.specialization,
    bioQuote: f.bioQuote,
    profileImage: f.profileImage || "",
    researchLink: f.researchLink || undefined,
    displayOrder: f.displayOrder,
    isActive: f.isActive,
    category:
      f.category === "STRUKTURAL"
        ? "struktural"
        : f.category === "STAF"
        ? "staf"
        : "dosen",
  }));

  const activeLeadershipPeriod =
    leadershipPeriods.find((p) => p.isCurrent) || null;
  const dbFaculty: FacultyItem[] = applyActiveLeadershipToFaculty(
    dbFacultyRawMapped,
    activeLeadershipPeriod
  );

  const dbKlbhCases: KlbhCaseItem[] = dbKlbhRaw.map((k) => ({
    id: k.id,
    caseNumber: k.caseNumber,
    clientName: k.clientName,
    category: k.category,
    assignedAdvocate: k.assignedAdvocate,
    stage: k.stage as KlbhCaseItem["stage"],
    urgency: k.urgency as KlbhCaseItem["urgency"],
    chronology: k.chronology,
    filingDate: k.filingDate.toISOString(),
    filingDateFormatted: k.filingDate.toLocaleDateString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  }));

  return (
    <AdminDashboardClient
      currentUser={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        roleLabel: ROLE_LABELS[user.role] || user.role,
      }}
      stats={{
        userCount: dashboardSummary.kpi.userCount,
        dbPostCount: dashboardSummary.kpi.totalPosts,
        dbEventCount: dashboardSummary.kpi.totalEvents,
      }}
      dashboardSummary={dashboardSummary}
      initialDbPosts={dbPosts}
      initialDbEvents={dbEvents}
      initialDbFaculty={dbFaculty}
      initialDbKlbhCases={dbKlbhCases}
      initialLeadershipPeriods={leadershipPeriods}
      initialAboutData={aboutData}
      initialDbFacilities={dbFacilitiesRaw.map((f) => ({
        id: f.id,
        name: f.name,
        category: f.category,
        description: f.description,
        imageUrl: f.imageUrl,
        location: f.location,
        capacity: f.capacity,
        order: f.order,
        isPublished: f.isPublished,
      }))}
      initialDbStudyCenters={dbStudyCentersRaw.map((s) => ({
        id: s.id,
        name: s.name,
        type: s.type,
        description: s.description,
        imageUrl: s.imageUrl,
        focusAreas: s.focusAreas,
        coordinator: s.coordinator,
        ctaLabel: s.ctaLabel,
        ctaLink: s.ctaLink,
        order: s.order,
        isPublished: s.isPublished,
      }))}
    />
  );
}
