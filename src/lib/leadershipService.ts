import { prisma } from "@/lib/prisma";
import { syncFacultyFromActiveLeadership } from "@/lib/leadershipSync";

export interface LeadershipFacultySummary {
  id: number;
  name: string;
  titles: string;
  nip: string | null;
  profileImage: string | null;
  researchLink: string | null;
}

export interface LeadershipMemberDTO {
  id: string;
  periodId: string;
  facultyId: number | null;
  roleTitle: string;
  displayOrder: number;
  customName: string | null;
  customNip: string | null;
  customPhotoUrl: string | null;
  displayName: string;
  displayNip: string | null;
  displayPhotoUrl: string;
  facultySlug: string | null;
  researchLink: string | null;
  faculty: LeadershipFacultySummary | null;
}

export interface LeadershipPeriodDTO {
  id: string;
  label: string;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  displayOrder: number;
  members: LeadershipMemberDTO[];
}

export function createFacultyProfileSlug(name: string, fallbackTitle?: string): string {
  const source =
    name && name.trim().length > 0
      ? name.trim()
      : fallbackTitle || "jajaran-fakultas-hukum";
  return source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function mapLeadershipPeriod(period: {
  id: string;
  label: string;
  startDate: Date | null;
  endDate: Date | null;
  isCurrent: boolean;
  description: string | null;
  displayOrder: number;
  members: {
    id: string;
    periodId: string;
    facultyId: number | null;
    roleTitle: string;
    displayOrder: number;
    customName: string | null;
    customNip: string | null;
    customPhotoUrl: string | null;
    faculty: {
      id: number;
      name: string;
      titles: string;
      nip: string | null;
      profileImage: string | null;
      researchLink: string | null;
    } | null;
  }[];
}): LeadershipPeriodDTO {
  return {
    id: period.id,
    label: period.label,
    startDate: period.startDate ? period.startDate.toISOString() : null,
    endDate: period.endDate ? period.endDate.toISOString() : null,
    isCurrent: period.isCurrent,
    description: period.description,
    displayOrder: period.displayOrder,
    members: period.members.map((m) => {
      const displayName =
        m.customName?.trim() || m.faculty?.name || "Pimpinan Fakultas Hukum";
      const displayNip = m.customNip?.trim() || m.faculty?.nip || null;
      const displayPhotoUrl =
        m.customPhotoUrl?.trim() ||
        m.faculty?.profileImage?.trim() ||
        "";
      const facultySlug = m.faculty
        ? createFacultyProfileSlug(m.faculty.name, m.faculty.titles)
        : null;

      return {
        id: m.id,
        periodId: m.periodId,
        facultyId: m.facultyId,
        roleTitle: m.roleTitle,
        displayOrder: m.displayOrder,
        customName: m.customName,
        customNip: m.customNip,
        customPhotoUrl: m.customPhotoUrl,
        displayName,
        displayNip,
        displayPhotoUrl,
        facultySlug,
        researchLink: m.faculty?.researchLink || null,
        faculty: m.faculty,
      };
    }),
  };
}

let seedPromise: Promise<void> | null = null;

/**
 * Inisialisasi aman jika tabel LeadershipPeriod masih kosong.
 */
export async function ensureLeadershipSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existingCount = await prisma.leadershipPeriod.count();
      if (existingCount > 0) {
        await syncFacultyFromActiveLeadership();
        return;
      }

      const allFaculty = await prisma.faculty.findMany({
        select: { id: true, name: true, nip: true },
      });

      const findFacultyId = (nip: string, nameFragment: string): number | null => {
        const byNip = allFaculty.find((f) => f.nip === nip);
        if (byNip) return byNip.id;
        const byName = allFaculty.find((f) =>
          f.name.toLowerCase().includes(nameFragment.toLowerCase())
        );
        return byName ? byName.id : null;
      };

      const dekanId = findFacultyId("FHUPB-002", "Zulkarnaen");
      const kaprodiId = findFacultyId("FHUPB-003", "Wulan Windiarti");
      const wadekId = findFacultyId("FHUPB-001", "Wening Ken");
      const septiId = findFacultyId("FHUPB-SEPTI", "Septi");
      const triasId = findFacultyId("FHUPB-TRIAS", "Trias");

      await prisma.$transaction(async (tx) => {
        const doubleCheck = await tx.leadershipPeriod.count();
        if (doubleCheck > 0) return;

        await tx.leadershipPeriod.create({
          data: {
            label: "November 2026 – Sekarang",
            startDate: new Date("2026-11-01T00:00:00.000Z"),
            isCurrent: true,
            description:
              "Periode kepemimpinan berjalan Fakultas Hukum Universitas Pelita Bangsa.",
            displayOrder: 1,
            members: {
              create: [
                {
                  facultyId: dekanId,
                  roleTitle: "Dekan Fakultas Hukum",
                  displayOrder: 1,
                  customName: dekanId ? null : "Muhammad Zulkarnaen Dharmawi, S.H., MH",
                },
                {
                  facultyId: kaprodiId,
                  roleTitle: "Ketua Program Studi Ilmu Hukum",
                  displayOrder: 2,
                  customName: kaprodiId ? null : "Dr. Wulan Windiarti, S.H., M.H",
                },
              ],
            },
          },
        });

        await tx.leadershipPeriod.create({
          data: {
            label: "Oktober 2025 – November 2026",
            startDate: new Date("2025-10-01T00:00:00.000Z"),
            endDate: new Date("2026-11-30T00:00:00.000Z"),
            isCurrent: false,
            description:
              "Struktural Dekanat dan Program Studi Ilmu Hukum periode Oktober 2025 – November 2026.",
            displayOrder: 2,
            members: {
              create: [
                {
                  facultyId: dekanId,
                  roleTitle: "Dekan Fakultas Hukum",
                  displayOrder: 1,
                  customName: dekanId ? null : "Muhammad Zulkarnaen Dharmawi, S.H., MH",
                },
                {
                  facultyId: wadekId,
                  roleTitle: "Wakil Dekan Fakultas Hukum",
                  displayOrder: 2,
                  customName: wadekId ? null : "Dr. Hj. R.R.Wening Ken Widodasih, S.H., M.M",
                },
                {
                  facultyId: kaprodiId,
                  roleTitle: "Ketua Program Studi Ilmu Hukum",
                  displayOrder: 3,
                  customName: kaprodiId ? null : "Dr. Wulan Windiarti, S.H., M.H",
                },
              ],
            },
          },
        });

        await tx.leadershipPeriod.create({
          data: {
            label: "2024 – 2025",
            startDate: new Date("2024-01-01T00:00:00.000Z"),
            endDate: new Date("2025-09-30T00:00:00.000Z"),
            isCurrent: false,
            description:
              "Kemandirian Fakultas (FH): Resmi berdiri mandiri sebagai Fakultas Hukum Universitas Pelita Bangsa dengan struktur dekanat perdana.",
            displayOrder: 3,
            members: {
              create: [
                {
                  facultyId: septiId,
                  roleTitle: "Dekan Fakultas Hukum",
                  displayOrder: 1,
                  customName: septiId ? null : "Ibu Septi Ayu",
                },
                {
                  facultyId: triasId,
                  roleTitle: "Ketua Program Studi Ilmu Hukum",
                  displayOrder: 2,
                  customName: triasId ? null : "Bapak Trias",
                },
              ],
            },
          },
        });

        await tx.leadershipPeriod.create({
          data: {
            label: "2022 – 2024",
            startDate: new Date("2022-01-01T00:00:00.000Z"),
            endDate: new Date("2024-01-01T00:00:00.000Z"),
            isCurrent: false,
            description:
              "Fase Transisi (FIKT): Transisi & penguatan mutu Program Studi Ilmu Hukum di bawah naungan FIKT menuju kemandirian kelembagaan.",
            displayOrder: 4,
            members: {
              create: [
                {
                  facultyId: septiId,
                  roleTitle: "Ketua Program Studi Ilmu Hukum",
                  displayOrder: 1,
                  customName: septiId ? null : "Ibu Septi Ayu",
                },
              ],
            },
          },
        });

        await tx.leadershipPeriod.create({
          data: {
            label: "2019 – 2022",
            startDate: new Date("2019-01-01T00:00:00.000Z"),
            endDate: new Date("2022-01-01T00:00:00.000Z"),
            isCurrent: false,
            description:
              "Fase Perintisan (FEBIS): Awal perjalanan Program Studi Ilmu Hukum di bawah naungan Fakultas Ekonomi, Bisnis, dan Ilmu Sosial (FEBIS) Universitas Pelita Bangsa.",
            displayOrder: 5,
            members: {
              create: [
                {
                  facultyId: null,
                  roleTitle: "Ketua Program Studi Ilmu Hukum",
                  displayOrder: 1,
                  customName: "Ibu Syifa & Ibu Arum",
                },
              ],
            },
          },
        });
      });

      await syncFacultyFromActiveLeadership();
    } finally {
      seedPromise = null;
    }
  })();

  return seedPromise;
}

export const leadershipPeriodInclude = {
  members: {
    orderBy: { displayOrder: "asc" as const },
    include: {
      faculty: {
        select: {
          id: true,
          name: true,
          titles: true,
          nip: true,
          profileImage: true,
          researchLink: true,
        },
      },
    },
  },
};

export async function getCurrentLeadershipPeriod(): Promise<LeadershipPeriodDTO | null> {
  try {
    await ensureLeadershipSeeded();

    const current = await prisma.leadershipPeriod.findFirst({
      where: { isCurrent: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      include: leadershipPeriodInclude,
    });

    if (!current) return null;
    return mapLeadershipPeriod(current);
  } catch (err) {
    console.error("[leadershipService] getCurrentLeadershipPeriod error:", err);
    return null;
  }
}

export async function getAllLeadershipPeriods(): Promise<LeadershipPeriodDTO[]> {
  try {
    await ensureLeadershipSeeded();

    const periods = await prisma.leadershipPeriod.findMany({
      orderBy: [
        { isCurrent: "desc" },
        { displayOrder: "asc" },
        { startDate: "desc" },
        { createdAt: "desc" },
      ],
      include: leadershipPeriodInclude,
    });

    return periods.map(mapLeadershipPeriod);
  } catch (err) {
    console.error("[leadershipService] getAllLeadershipPeriods error:", err);
    return [];
  }
}
