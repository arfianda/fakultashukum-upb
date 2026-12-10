import { prisma } from "@/lib/prisma";

export interface FacultyProfileDTO {
  id: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  deanMessageTitle: string;
  deanMessageBody: string;
  deanSignatureName: string;
  deanSignatureRole: string;
  visionText: string;
  historyTitle: string;
  historySubtitle: string;
  historyIntroBox: string;
  contactPhone: string | null;
  contactWhatsappUrl: string | null;
  updatedAt: string;
}

export interface FacultyMissionDTO {
  id: string;
  code: string;
  title: string;
  description: string;
  displayOrder: number;
}

export interface HistoryLeaderItem {
  role: string;
  name: string;
}

export interface HistoryMilestoneDTO {
  id: string;
  periodLabel: string;
  phaseBadge: string;
  title: string;
  description: string;
  leaders: HistoryLeaderItem[];
  isCurrent: boolean;
  displayOrder: number;
}

export interface AboutPageDataDTO {
  profile: FacultyProfileDTO;
  missions: FacultyMissionDTO[];
  milestones: HistoryMilestoneDTO[];
}

export const DEFAULT_FACULTY_PROFILE: Omit<FacultyProfileDTO, "updatedAt"> = {
  id: "main",
  heroEyebrow: "PROFIL & IDENTITAS INSTITUSI",
  heroTitle: "Tentang Fakultas Hukum Universitas Pelita Bangsa",
  heroSubtitle:
    "Visi keilmuan, sejarah dedikasi pendirian, dan amanat Dekan dalam mencetak yuris unggul yang berakhlak mulia.",
  deanMessageTitle: "Amanat Dekan Fakultas Hukum",
  deanMessageBody:
    "Hukum bukanlah sekadar kompilasi aturan formal yang dingin, melainkan instrumen moral tertinggi yang menjaga martabat kemanusiaan, menjamin kepastian berusaha, dan mewujudkan keadilan substantif bagi seluruh elemen bangsa.\n\nFakultas Hukum UPB berdiri di jantung koridor industri terbesar Asia Tenggara dengan komitmen mendidik para calon yuris yang tidak hanya cerdas mengurai teks perundang-undangan, melainkan teguh memegang sumpah profesi dan integritas moral.",
  deanSignatureName: "Dekan Fakultas Hukum",
  deanSignatureRole: "Fakultas Hukum Universitas Pelita Bangsa",
  visionText:
    "Menjadi pusat pendidikan tinggi hukum terkemuka di tingkat nasional yang unggul dalam penguasaan hukum bisnis industri dan kemahiran peradilan yang berintegritas pada tahun 2030.",
  historyTitle: "Sejarah Fakultas Hukum",
  historySubtitle:
    "Perjalanan transformasi kelembagaan dan estafet kepemimpinan Fakultas Hukum Universitas Pelita Bangsa dari masa ke masa.",
  historyIntroBox:
    "Perjalanan Fakultas Hukum Universitas Pelita Bangsa mencerminkan dinamika pertumbuhan institusi yang adaptif dan berkelanjutan. Dimulai sebagai sebuah program studi di bawah naungan fakultas lintas disiplin, Program Studi Hukum terus berkembang secara akademik maupun kelembagaan hingga resmi berdiri mandiri sebagai Fakultas Hukum yang berfokus mencetak lulusan hukum yang berintegritas, profesional, dan relevan dengan perkembangan zaman.",
  contactPhone: "(021) 2851 8181",
  contactWhatsappUrl: "https://wa.me/6281290008801",
};

export const DEFAULT_MISSIONS: Omit<FacultyMissionDTO, "id">[] = [
  {
    code: "MISI 01",
    title: "Pendidikan Berstandar Tinggi",
    description:
      "Menyelenggarakan kurikulum ilmu hukum yang adaptif terhadap dinamika transformasi hukum digital dan industri.",
    displayOrder: 1,
  },
  {
    code: "MISI 02",
    title: "Riset Yuridis Berdampak",
    description:
      "Menghasilkan publikasi ilmiah dan analisis putusan yang berkontribusi nyata bagi pembaruan hukum nasional.",
    displayOrder: 2,
  },
  {
    code: "MISI 03",
    title: "Pengabdian Bantuan Hukum",
    description:
      "Memberikan pendampingan hukum cuma-cuma bagi masyarakat demi mewujudkan akses keadilan yang merata.",
    displayOrder: 3,
  },
];

export const DEFAULT_MILESTONES: Omit<HistoryMilestoneDTO, "id">[] = [
  {
    periodLabel: "2019 – 2022",
    phaseBadge: "Fase Perintisan (FEBIS)",
    title: "Awal Perjalanan di Bawah Naungan FEBIS",
    description:
      "Pada fase awal berdirinya, Program Studi Ilmu Hukum beroperasi sebagai bagian dari Fakultas Ekonomi, Bisnis, dan Ilmu Sosial (FEBIS) Universitas Pelita Bangsa. Kepemimpinan program studi pada periode ini meletakkan fondasi dasar kurikulum serta tata kelola akademik.",
    leaders: [{ role: "Kaprodi", name: "Ibu Syifa & Ibu Arum" }],
    isCurrent: false,
    displayOrder: 1,
  },
  {
    periodLabel: "2022 – 2024",
    phaseBadge: "Fase Transisi (FIKT)",
    title: "Transisi & Penguatan Mutu di Bawah FIKT",
    description:
      "Seiring dengan restrukturisasi klaster keilmuan universitas, Program Studi Ilmu Hukum bernaung di bawah FIKT dalam rangka penguatan mutu akademik dan kesiapan kemandirian kelembagaan.",
    leaders: [{ role: "Kaprodi", name: "Ibu Septi Ayu" }],
    isCurrent: false,
    displayOrder: 2,
  },
  {
    periodLabel: "2024 – 2025",
    phaseBadge: "Kemandirian Fakultas (FH)",
    title: "Resmi Berdiri Mandiri sebagai Fakultas Hukum",
    description:
      "Tonggak sejarah baru tercapai dengan berdirinya Fakultas Hukum (FH) Universitas Pelita Bangsa secara mandiri dengan struktur dekanat perdana.",
    leaders: [
      { role: "Dekan", name: "Ibu Septi Ayu" },
      { role: "Kaprodi", name: "Bapak Trias" },
    ],
    isCurrent: false,
    displayOrder: 3,
  },
  {
    periodLabel: "Oktober 2025 – November 2026",
    phaseBadge: "Periode Transisi (FH)",
    title: "Penguatan Tata Kelola & Struktur Dekanat",
    description:
      "Struktural Dekanat dan Program Studi Ilmu Hukum Fakultas Hukum Universitas Pelita Bangsa pada periode Oktober 2025 – November 2026.",
    leaders: [
      { role: "Dekan", name: "Muhammad Zulkarnaen Dharmawi, S.H., MH" },
      { role: "Wakil Dekan", name: "Dr. Hj. R.R.Wening Ken Widodasih, S.H., M.M" },
      { role: "Kaprodi", name: "Dr. Wulan Windiarti, S.H., M.H" },
    ],
    isCurrent: false,
    displayOrder: 4,
  },
  {
    periodLabel: "November 2026 – Sekarang",
    phaseBadge: "Periode Berjalan (FH)",
    title: "Penguatan Tata Kelola & Pengembangan Fakultas",
    description:
      "Fakultas Hukum terus memperluas jejaring, kualitas tridarma perguruan tinggi, serta tata kelola fakultas di bawah jajaran pimpinan saat ini.",
    leaders: [
      { role: "Dekan", name: "Muhammad Zulkarnaen Dharmawi, S.H., MH" },
      { role: "Kaprodi", name: "Dr. Wulan Windiarti, S.H., M.H" },
    ],
    isCurrent: true,
    displayOrder: 5,
  },
];

function normalizeLeaders(raw: unknown): HistoryLeaderItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { role?: unknown; name?: unknown } =>
        Boolean(item) && typeof item === "object"
    )
    .map((item) => ({
      role: typeof item.role === "string" ? item.role : "",
      name: typeof item.name === "string" ? item.name : "",
    }))
    .filter((item) => item.role.length > 0 || item.name.length > 0);
}

let seedPromise: Promise<void> | null = null;

export async function ensureProfileAndHistorySeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const [existingProfile, missionCount, milestoneCount] = await Promise.all([
        prisma.facultyProfile.findUnique({ where: { id: "main" } }),
        prisma.facultyMission.count(),
        prisma.historyMilestone.count(),
      ]);

      if (!existingProfile) {
        await prisma.facultyProfile.create({
          data: DEFAULT_FACULTY_PROFILE,
        });
      }

      if (missionCount === 0) {
        await prisma.facultyMission.createMany({
          data: DEFAULT_MISSIONS,
        });
      }

      if (milestoneCount === 0) {
        for (const m of DEFAULT_MILESTONES) {
          await prisma.historyMilestone.create({
            data: {
              periodLabel: m.periodLabel,
              phaseBadge: m.phaseBadge,
              title: m.title,
              description: m.description,
              leaders: m.leaders as unknown as object[],
              isCurrent: m.isCurrent,
              displayOrder: m.displayOrder,
            },
          });
        }
      }
    } finally {
      seedPromise = null;
    }
  })();

  return seedPromise;
}

export async function getAboutPageData(): Promise<AboutPageDataDTO> {
  try {
    await ensureProfileAndHistorySeeded();

    const [profileRow, missionRows, milestoneRows] = await Promise.all([
      prisma.facultyProfile.findUnique({ where: { id: "main" } }),
      prisma.facultyMission.findMany({ orderBy: { displayOrder: "asc" } }),
      prisma.historyMilestone.findMany({ orderBy: { displayOrder: "asc" } }),
    ]);

    const profile: FacultyProfileDTO = profileRow
      ? {
          id: profileRow.id,
          heroEyebrow: profileRow.heroEyebrow,
          heroTitle: profileRow.heroTitle,
          heroSubtitle: profileRow.heroSubtitle,
          deanMessageTitle: profileRow.deanMessageTitle,
          deanMessageBody: profileRow.deanMessageBody,
          deanSignatureName: profileRow.deanSignatureName,
          deanSignatureRole: profileRow.deanSignatureRole,
          visionText: profileRow.visionText,
          historyTitle: profileRow.historyTitle,
          historySubtitle: profileRow.historySubtitle,
          historyIntroBox: profileRow.historyIntroBox,
          contactPhone: profileRow.contactPhone,
          contactWhatsappUrl: profileRow.contactWhatsappUrl,
          updatedAt: profileRow.updatedAt.toISOString(),
        }
      : {
          ...DEFAULT_FACULTY_PROFILE,
          updatedAt: new Date().toISOString(),
        };

    const missions: FacultyMissionDTO[] =
      missionRows.length > 0
        ? missionRows
        : DEFAULT_MISSIONS.map((m, idx) => ({ ...m, id: `default-m-${idx}` }));

    const milestones: HistoryMilestoneDTO[] =
      milestoneRows.length > 0
        ? milestoneRows.map((m) => ({
            id: m.id,
            periodLabel: m.periodLabel,
            phaseBadge: m.phaseBadge,
            title: m.title,
            description: m.description,
            leaders: normalizeLeaders(m.leaders),
            isCurrent: m.isCurrent,
            displayOrder: m.displayOrder,
          }))
        : DEFAULT_MILESTONES.map((m, idx) => ({ ...m, id: `default-h-${idx}` }));

    return { profile, missions, milestones };
  } catch (err) {
    console.error("[profileService] getAboutPageData error:", err);
    return {
      profile: {
        ...DEFAULT_FACULTY_PROFILE,
        updatedAt: new Date().toISOString(),
      },
      missions: DEFAULT_MISSIONS.map((m, idx) => ({
        ...m,
        id: `default-m-${idx}`,
      })),
      milestones: DEFAULT_MILESTONES.map((m, idx) => ({
        ...m,
        id: `default-h-${idx}`,
      })),
    };
  }
}
