import { prisma } from "@/lib/prisma";

export interface WeeklyPublicationDay {
  dateIso: string;
  dayLabel: string;
  count: number;
  desc: string;
}

export interface ActionQueueItem {
  id: string;
  kind: "klbh" | "draft_post" | "upcoming_event" | "esign";
  title: string;
  subtitle: string;
  urgency: string;
  actionLabel: "Tinjau" | "Edit" | "Lihat";
  href?: string;
  targetTab?: "articles" | "agenda" | "klbh";
  sortTime: number;
}

export interface DashboardSummary {
  serverTodayIso: string;
  kpi: {
    userCount: number;
    totalPosts: number;
    publishedPostsThisMonth: number;
    monthlyPublicationTarget: number;
    totalEvents: number;
    totalFaculty: number;
    klbhPendingCount: number;
    esignBadgeCount: number;
  };
  latestPublishedPost: {
    id: number;
    title: string;
    publishedAtIso: string;
    publishedAtLabel: string;
  } | null;
  weeklyPublications: {
    days: WeeklyPublicationDay[];
    totalLast7Days: number;
  };
  actionQueue: {
    items: ActionQueueItem[];
    totalCount: number;
  };
}

const JAKARTA_TZ = "Asia/Jakarta";
const SHORT_DAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;

export function toJakartaDateIso(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function formatJakartaTime(date: Date): string {
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: JAKARTA_TZ,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .format(date)
      .replace(":", ".") + " WIB"
  );
}

export function formatJakartaDateShort(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getJakartaDayOfWeek(date: Date): number {
  const iso = toJakartaDateIso(date);
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function getJakartaMonthBounds(now: Date): { monthStart: Date; monthEnd: Date } {
  const iso = toJakartaDateIso(now);
  const [y, m] = iso.split("-").map(Number);
  // Asia/Jakarta is UTC+7
  const monthStart = new Date(Date.UTC(y, m - 1, 1, -7, 0, 0, 0));
  const monthEnd = new Date(Date.UTC(y, m, 0, 16, 59, 59, 999));
  return { monthStart, monthEnd };
}

function getJakartaDayStartUtc(date: Date, offsetDays = 0): Date {
  const iso = toJakartaDateIso(date);
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + offsetDays, -7, 0, 0, 0));
}

export async function getAdminDashboardSummary(options?: {
  role?: string;
  userId?: number;
}): Promise<DashboardSummary> {
  const userRole = options?.role || "";
  const now = new Date();
  const serverTodayIso = toJakartaDateIso(now);
  const { monthStart, monthEnd } = getJakartaMonthBounds(now);
  const sevenDaysAgoStart = getJakartaDayStartUtc(now, -6);
  const todayStart = getJakartaDayStartUtc(now, 0);
  const sevenDaysAheadEnd = new Date(getJakartaDayStartUtc(now, 8).getTime() - 1);

  const [
    userCount,
    totalPosts,
    publishedPostsThisMonth,
    latestPublishedPostRaw,
    recentPublishedPosts,
    totalEvents,
    totalFaculty,
    draftPosts,
    draftPostsCount,
    upcomingEvents,
    upcomingEventsCount,
    activeKlbhCases,
    klbhPendingCount,
    submittedEsignDocs,
    submittedEsignCount,
    pendingSignEsignDocs,
    pendingSignEsignCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.post.count(),
    prisma.post.count({
      where: {
        status: "PUBLISHED",
        OR: [
          { publishedAt: { gte: monthStart, lte: monthEnd } },
          { publishedAt: null, createdAt: { gte: monthStart, lte: monthEnd } },
        ],
      },
    }),
    prisma.post.findFirst({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        publishedAt: true,
        createdAt: true,
      },
    }),
    prisma.post.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { publishedAt: { gte: sevenDaysAgoStart } },
          { publishedAt: null, createdAt: { gte: sevenDaysAgoStart } },
        ],
      },
      select: {
        publishedAt: true,
        createdAt: true,
      },
    }),
    prisma.event.count(),
    prisma.faculty.count(),
    prisma.post.findMany({
      where: { status: "DRAFT" },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        updatedAt: true,
      },
    }),
    prisma.post.count({
      where: { status: "DRAFT" },
    }),
    prisma.event.findMany({
      where: {
        eventDate: {
          gte: todayStart,
          lte: sevenDaysAheadEnd,
        },
      },
      orderBy: { eventDate: "asc" },
      take: 5,
      select: {
        id: true,
        title: true,
        eventDate: true,
        location: true,
      },
    }),
    prisma.event.count({
      where: {
        eventDate: {
          gte: todayStart,
          lte: sevenDaysAheadEnd,
        },
      },
    }),
    prisma.klbhCase.findMany({
      where: { stage: { not: "SELESAI" } },
      orderBy: [{ urgency: "asc" }, { filingDate: "desc" }],
      take: 5,
      select: {
        id: true,
        caseNumber: true,
        clientName: true,
        category: true,
        stage: true,
        urgency: true,
        filingDate: true,
      },
    }),
    prisma.klbhCase.count({
      where: { stage: { not: "SELESAI" } },
    }),
    prisma.documentSignRequest.findMany({
      where: { status: "SUBMITTED" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        trackingCode: true,
        title: true,
        createdAt: true,
        requester: {
          select: { name: true },
        },
      },
    }),
    prisma.documentSignRequest.count({
      where: { status: "SUBMITTED" },
    }),
    prisma.documentSignRequest.findMany({
      where: { status: "PENDING_SIGNATURE" },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: {
        id: true,
        trackingCode: true,
        documentNumber: true,
        title: true,
        updatedAt: true,
        requester: {
          select: { name: true },
        },
      },
    }),
    prisma.documentSignRequest.count({
      where: { status: "PENDING_SIGNATURE" },
    }),
  ]);

  // Build 7-day publication counts ending today (in Asia/Jakarta)
  const countsByIso = new Map<string, number>();
  for (const post of recentPublishedPosts) {
    const effectiveDate = post.publishedAt ?? post.createdAt;
    const iso = toJakartaDateIso(effectiveDate);
    countsByIso.set(iso, (countsByIso.get(iso) ?? 0) + 1);
  }

  const days: WeeklyPublicationDay[] = [];
  let totalLast7Days = 0;
  for (let offset = -6; offset <= 0; offset++) {
    const dayDate = getJakartaDayStartUtc(now, offset);
    // Add 12 hours to land cleanly inside the Jakarta calendar day
    const midDay = new Date(dayDate.getTime() + 12 * 3600 * 1000);
    const dateIso = toJakartaDateIso(midDay);
    const dayIdx = getJakartaDayOfWeek(midDay);
    const dayLabel = SHORT_DAYS_ID[dayIdx] ?? "Min";
    const count = countsByIso.get(dateIso) ?? 0;
    totalLast7Days += count;
    days.push({
      dateIso,
      dayLabel,
      count,
      desc:
        count === 0
          ? "Belum ada naskah terbit"
          : `${count} naskah terbit`,
    });
  }

  // Build Dynamic Action Queue
  const queueCandidates: ActionQueueItem[] = [];

  const showAdminEsignQueue =
    !userRole || userRole === "ADMIN" || userRole === "SUPER_ADMIN";
  const showSignerEsignQueue =
    userRole === "DEKAN" || userRole === "WADEK" || userRole === "SUPER_ADMIN";

  let esignQueueCount = 0;

  if (showAdminEsignQueue) {
    esignQueueCount += submittedEsignCount;
    for (const doc of submittedEsignDocs) {
      queueCandidates.push({
        id: `esign-verify-${doc.id}`,
        kind: "esign",
        title: doc.title,
        subtitle: `${doc.trackingCode} • Pemohon: ${doc.requester.name}`,
        urgency: "E-Sign: Perlu Verifikasi Admin",
        actionLabel: "Tinjau",
        href: `/admin/esign?tab=verify&id=${doc.id}`,
        sortTime: Number.MAX_SAFE_INTEGER - 20,
      });
    }
  }

  if (showSignerEsignQueue) {
    esignQueueCount += pendingSignEsignCount;
    for (const doc of pendingSignEsignDocs) {
      queueCandidates.push({
        id: `esign-sign-${doc.id}`,
        kind: "esign",
        title: doc.title,
        subtitle: `${doc.documentNumber || doc.trackingCode} • Pemohon: ${doc.requester.name}`,
        urgency: "E-Sign: Menunggu TTD Pimpinan",
        actionLabel: "Tinjau",
        href: `/admin/esign?tab=sign&id=${doc.id}`,
        sortTime: Number.MAX_SAFE_INTEGER - 10,
      });
    }
  }

  const esignBadgeCount =
    userRole === "ADMIN" || userRole === "SUPER_ADMIN"
      ? submittedEsignCount
      : userRole === "DEKAN" || userRole === "WADEK"
      ? pendingSignEsignCount
      : 0;

  for (const klbh of activeKlbhCases) {
    queueCandidates.push({
      id: `klbh-${klbh.id}`,
      kind: "klbh",
      title: `${klbh.clientName} (${klbh.category})`,
      subtitle: `${klbh.caseNumber} • Masuk ${formatJakartaDateShort(klbh.filingDate)}`,
      urgency: klbh.urgency === "TINGGI" ? "Prioritas Tinggi" : "Perkara Aktif",
      actionLabel: "Tinjau",
      targetTab: "klbh",
      sortTime:
        klbh.urgency === "TINGGI"
          ? Number.MAX_SAFE_INTEGER - 100
          : klbh.filingDate.getTime(),
    });
  }

  for (const draft of draftPosts) {
    queueCandidates.push({
      id: `draft-${draft.id}`,
      kind: "draft_post",
      title: draft.title,
      subtitle: `Draf artikel • Diubah ${formatJakartaDateShort(draft.updatedAt)}`,
      urgency: "Perlu ditinjau / terbitkan",
      actionLabel: "Edit",
      href: `/admin/berita/${draft.id}/edit`,
      sortTime: draft.updatedAt.getTime(),
    });
  }

  for (const ev of upcomingEvents) {
    const diffMs = ev.eventDate.getTime() - now.getTime();
    const diffDays = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const urgency =
      diffDays === 0
        ? "Hari ini"
        : diffDays === 1
        ? "Besok"
        : `${diffDays} hari lagi`;

    queueCandidates.push({
      id: `event-${ev.id}`,
      kind: "upcoming_event",
      title: ev.title,
      subtitle: `${formatJakartaDateShort(ev.eventDate)} • ${ev.location}`,
      urgency,
      actionLabel: "Lihat",
      targetTab: "agenda",
      // Prioritize closer upcoming events at the top
      sortTime: Number.MAX_SAFE_INTEGER - Math.max(0, ev.eventDate.getTime()),
    });
  }

  queueCandidates.sort((a, b) => b.sortTime - a.sortTime);

  const latestPublishedPost = latestPublishedPostRaw
    ? {
        id: latestPublishedPostRaw.id,
        title: latestPublishedPostRaw.title,
        publishedAtIso: toJakartaDateIso(
          latestPublishedPostRaw.publishedAt ?? latestPublishedPostRaw.createdAt
        ),
        publishedAtLabel: formatJakartaDateShort(
          latestPublishedPostRaw.publishedAt ?? latestPublishedPostRaw.createdAt
        ),
      }
    : null;

  return {
    serverTodayIso,
    kpi: {
      userCount,
      totalPosts,
      publishedPostsThisMonth,
      monthlyPublicationTarget: 10,
      totalEvents,
      totalFaculty,
      klbhPendingCount,
      esignBadgeCount,
    },
    latestPublishedPost,
    weeklyPublications: {
      days,
      totalLast7Days,
    },
    actionQueue: {
      items: queueCandidates.slice(0, 5),
      totalCount:
        esignQueueCount +
        klbhPendingCount +
        draftPostsCount +
        upcomingEventsCount,
    },
  };
}
