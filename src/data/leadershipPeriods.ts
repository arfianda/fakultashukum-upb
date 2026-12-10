import {
  BookOpen,
  Building2,
  Landmark,
  Award,
  type LucideIcon,
} from "lucide-react";

export interface LeadershipMember {
  role: "Dekan" | "Wakil Dekan" | "Kaprodi";
  name: string;
}

export interface HistoryMilestone {
  id: string;
  period: string;
  badge: string;
  title: string;
  description: string;
  leaders: LeadershipMember[];
  icon: LucideIcon;
  isCurrent?: boolean;
}

export const HISTORY_HEADER = {
  kicker: "SEJARAH & TONGGAK KEPEMIMPINAN",
  title: "Sejarah Fakultas Hukum",
  subtitle:
    "Perjalanan transformasi kelembagaan dan estafet kepemimpinan Fakultas Hukum Universitas Pelita Bangsa dari masa ke masa.",
  intro:
    "Perjalanan Fakultas Hukum Universitas Pelita Bangsa mencerminkan dinamika pertumbuhan institusi yang adaptif dan berkelanjutan. Dimulai sebagai sebuah program studi di bawah naungan fakultas lintas disiplin, Program Studi Hukum terus berkembang secara akademik maupun kelembagaan hingga resmi berdiri mandiri sebagai Fakultas Hukum yang berfokus mencetak lulusan hukum yang berintegritas, profesional, dan relevan dengan perkembangan zaman.",
};

export const HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    id: "febis-2019-2022",
    period: "2019 – 2022",
    badge: "Fase Perintisan (FEBIS)",
    title: "Awal Perjalanan di Bawah Naungan FEBIS",
    description:
      "Pada fase awal berdirinya, Program Studi Ilmu Hukum beroperasi sebagai bagian dari Fakultas Ekonomi, Bisnis, dan Ilmu Sosial (FEBIS) Universitas Pelita Bangsa. Kepemimpinan program studi pada periode ini meletakkan fondasi dasar kurikulum serta tata kelola akademik.",
    leaders: [{ role: "Kaprodi", name: "Ibu Syifa & Ibu Arum" }],
    icon: BookOpen,
  },
  {
    id: "fikt-2022-2024",
    period: "2022 – 2024",
    badge: "Fase Transisi (FIKT)",
    title: "Transisi & Penguatan Mutu di Bawah FIKT",
    description:
      "Seiring dengan restrukturisasi klaster keilmuan universitas, Program Studi Ilmu Hukum bernaung di bawah FIKT dalam rangka penguatan mutu akademik dan kesiapan kemandirian kelembagaan.",
    leaders: [{ role: "Kaprodi", name: "Ibu Septi Ayu" }],
    icon: Building2,
  },
  {
    id: "fh-mandiri-2024-2025",
    period: "2024 – 2025",
    badge: "Kemandirian Fakultas (FH)",
    title: "Resmi Berdiri Mandiri sebagai Fakultas Hukum",
    description:
      "Tonggak sejarah baru tercapai dengan berdirinya Fakultas Hukum (FH) Universitas Pelita Bangsa secara mandiri dengan struktur dekanat perdana.",
    leaders: [
      { role: "Dekan", name: "Ibu Septi Ayu" },
      { role: "Kaprodi", name: "Bapak Trias" },
    ],
    icon: Landmark,
  },
  {
    id: "fh-transisi-okt-des-2025",
    period: "Oktober 2025 – November 2026",
    badge: "Periode Transisi (FH)",
    title: "Penguatan Tata Kelola & Struktur Dekanat",
    description:
      "Struktural Dekanat dan Program Studi Ilmu Hukum Fakultas Hukum Universitas Pelita Bangsa pada periode Oktober 2025 – November 2026.",
    leaders: [
      { role: "Dekan", name: "Muhammad Zulkarnaen Dharmawi, S.H., MH" },
      { role: "Wakil Dekan", name: "Dr. Hj. R.R.Wening Ken Widodasih, S.H., M.M" },
      { role: "Kaprodi", name: "Dr. Wulan Windiarti, S.H., M.H" },
    ],
    icon: Award,
  },
  {
    id: "fh-berjalan-2026",
    period: "November 2026 – Sekarang",
    badge: "Periode Berjalan (FH)",
    title: "Penguatan Tata Kelola & Pengembangan Fakultas",
    description:
      "Fakultas Hukum terus memperluas jejaring, kualitas tridarma perguruan tinggi, serta tata kelola fakultas di bawah jajaran pimpinan saat ini.",
    leaders: [
      { role: "Dekan", name: "Muhammad Zulkarnaen Dharmawi, S.H., MH" },
      { role: "Kaprodi", name: "Dr. Wulan Windiarti, S.H., M.H" },
    ],
    icon: Award,
    isCurrent: true,
  },
];

/**
 * Periode kepengurusan sebelumnya, diurutkan dari yang terbaru ke terlama.
 */
export const PREVIOUS_LEADERSHIP_PERIODS: HistoryMilestone[] = [
  ...HISTORY_MILESTONES.filter((m) => !m.isCurrent),
].reverse();

export const CURRENT_LEADERSHIP_PERIOD: HistoryMilestone | undefined =
  HISTORY_MILESTONES.find((m) => m.isCurrent);
