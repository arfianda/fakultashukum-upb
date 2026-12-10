import { prisma } from "@/lib/prisma";
import type { FacultyItem } from "@/data/initialData";
import type { LeadershipPeriodDTO } from "@/lib/leadershipService";

const STRUCTURAL_TITLE_KEYWORDS = [
  "dekan",
  "wakil dekan",
  "kaprodi",
  "ketua program studi",
  "struktural",
];

export function hasStructuralTitle(titles: string): boolean {
  const lower = titles.toLowerCase();
  return STRUCTURAL_TITLE_KEYWORDS.some((kw) => lower.includes(kw));
}

/**
 * Memetakan & mengurutkan daftar FacultyItem secara dinamis berdasarkan
 * periode kepemimpinan aktif (`isCurrent: true`).
 */
export function applyActiveLeadershipToFaculty(
  facultyList: FacultyItem[],
  activePeriod: LeadershipPeriodDTO | null
): FacultyItem[] {
  const activeMemberMap = new Map<
    number,
    { roleTitle: string; displayOrder: number }
  >();

  if (activePeriod) {
    for (const member of activePeriod.members) {
      if (member.facultyId !== null && !activeMemberMap.has(member.facultyId)) {
        activeMemberMap.set(member.facultyId, {
          roleTitle: member.roleTitle.trim(),
          displayOrder: member.displayOrder,
        });
      }
    }
  }

  const mapped = facultyList.map((f) => {
    const activeMember = activeMemberMap.get(f.id);
    if (activeMember) {
      return {
        ...f,
        category: "struktural" as const,
        titles: activeMember.roleTitle,
        displayOrder: activeMember.displayOrder,
      };
    }

    const fallbackCategory: "dosen" | "staf" =
      f.category === "staf" ? "staf" : "dosen";
    const cleanedTitles =
      f.category === "struktural" || hasStructuralTitle(f.titles)
        ? "Dosen Fakultas Hukum"
        : f.titles;

    return {
      ...f,
      category: fallbackCategory,
      titles: cleanedTitles,
    };
  });

  return mapped.sort((a, b) => {
    const aActive = activeMemberMap.has(a.id);
    const bActive = activeMemberMap.has(b.id);
    if (aActive && !bActive) return -1;
    if (!aActive && bActive) return 1;
    if (a.displayOrder !== b.displayOrder) {
      return a.displayOrder - b.displayOrder;
    }
    return a.id - b.id;
  });
}

export interface LeadershipSyncResult {
  activePeriodId: string | null;
  updatedToStruktural: number;
  revertedToDosen: number;
}

/**
 * Menyelaraskan tabel `Faculty` dengan periode kepemimpinan aktif (`isCurrent: true`)
 * sebagai single source of truth untuk status struktural & jabatan utama.
 */
export async function syncFacultyFromActiveLeadership(): Promise<LeadershipSyncResult> {
  const activePeriod = await prisma.leadershipPeriod.findFirst({
    where: { isCurrent: true },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    include: {
      members: {
        orderBy: { displayOrder: "asc" },
      },
    },
  });

  if (!activePeriod) {
    return {
      activePeriodId: null,
      updatedToStruktural: 0,
      revertedToDosen: 0,
    };
  }

  const activeMemberMap = new Map<
    number,
    { roleTitle: string; displayOrder: number }
  >();

  for (const member of activePeriod.members) {
    if (member.facultyId !== null && !activeMemberMap.has(member.facultyId)) {
      activeMemberMap.set(member.facultyId, {
        roleTitle: member.roleTitle.trim(),
        displayOrder: member.displayOrder,
      });
    }
  }

  const allFaculty = await prisma.faculty.findMany({
    select: {
      id: true,
      category: true,
      titles: true,
      displayOrder: true,
    },
  });

  const updates: Promise<unknown>[] = [];
  let updatedToStruktural = 0;
  let revertedToDosen = 0;

  for (const f of allFaculty) {
    const activeMember = activeMemberMap.get(f.id);

    if (activeMember) {
      const needsUpdate =
        f.category !== "STRUKTURAL" ||
        f.titles !== activeMember.roleTitle ||
        f.displayOrder !== activeMember.displayOrder;

      if (needsUpdate) {
        updatedToStruktural++;
        updates.push(
          prisma.faculty.update({
            where: { id: f.id },
            data: {
              category: "STRUKTURAL",
              titles: activeMember.roleTitle,
              displayOrder: activeMember.displayOrder,
            },
          })
        );
      }
    } else if (f.category === "STRUKTURAL" || hasStructuralTitle(f.titles)) {
      revertedToDosen++;
      updates.push(
        prisma.faculty.update({
          where: { id: f.id },
          data: {
            category: "DOSEN",
            titles: "Dosen Fakultas Hukum",
          },
        })
      );
    }
  }

  if (updates.length > 0) {
    await Promise.all(updates);
  }

  return {
    activePeriodId: activePeriod.id,
    updatedToStruktural,
    revertedToDosen,
  };
}
