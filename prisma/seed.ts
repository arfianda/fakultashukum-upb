import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

const prisma = new PrismaClient();

const seedEnvSchema = z.object({
  SEED_ADMIN_EMAIL: z
    .string({ message: "SEED_ADMIN_EMAIL wajib diatur di .env" })
    .trim()
    .email("Format SEED_ADMIN_EMAIL tidak valid"),
  SEED_ADMIN_PASSWORD: z
    .string({ message: "SEED_ADMIN_PASSWORD wajib diatur di .env" })
    .min(8, "SEED_ADMIN_PASSWORD minimal 8 karakter"),
  SEED_ADMIN_NAME: z
    .string()
    .trim()
    .min(2)
    .optional()
    .default("Super Administrator FH UPB"),
  SEED_ADMIN_IDENTIFIER: z
    .string()
    .trim()
    .min(2)
    .optional()
    .default("SA-FHUPB-001"),
});

async function main() {
  const parsedEnv = seedEnvSchema.safeParse({
    SEED_ADMIN_EMAIL: process.env.SEED_ADMIN_EMAIL,
    SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD,
    SEED_ADMIN_NAME: process.env.SEED_ADMIN_NAME,
    SEED_ADMIN_IDENTIFIER: process.env.SEED_ADMIN_IDENTIFIER,
  });

  if (!parsedEnv.success) {
    const issues = parsedEnv.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Validasi environment seed gagal: ${issues}`);
  }

  const {
    SEED_ADMIN_EMAIL,
    SEED_ADMIN_PASSWORD,
    SEED_ADMIN_NAME,
    SEED_ADMIN_IDENTIFIER,
  } = parsedEnv.data;

  // Hash password dengan bcrypt cost factor 12
  const passwordHash = await bcrypt.hash(SEED_ADMIN_PASSWORD, 12);

  // Idempotent upsert untuk Laboratorium dasar Fakultas Hukum
  const defaultLabs = [
    {
      name: "Laboratorium Peradilan Semu",
      slug: "laboratorium-peradilan-semu",
      description:
        "Fasilitas praktik litigasi, simulasi persidangan, dan pemberkasan perkara berstandar Mahkamah Agung RI.",
    },
    {
      name: "Klinik Bantuan Hukum (KLBH)",
      slug: "klinik-bantuan-hukum",
      description:
        "Pusat konsultasi hukum, advokasi pro-bono masyarakat, dan pendidikan hukum klinis mahasiswa.",
    },
  ];

  for (const lab of defaultLabs) {
    await prisma.lab.upsert({
      where: { slug: lab.slug },
      update: {
        name: lab.name,
        description: lab.description,
      },
      create: lab,
    });
  }

  // Idempotent upsert untuk akun SUPER_ADMIN
  const superAdmin = await prisma.user.upsert({
    where: { email: SEED_ADMIN_EMAIL },
    update: {
      name: SEED_ADMIN_NAME,
      identifier: SEED_ADMIN_IDENTIFIER,
      passwordHash,
      role: Role.SUPER_ADMIN,
      isActive: true,
      mustChangePassword: false,
      failedLoginCount: 0,
      lockedUntil: null,
    },
    create: {
      name: SEED_ADMIN_NAME,
      email: SEED_ADMIN_EMAIL,
      identifier: SEED_ADMIN_IDENTIFIER,
      passwordHash,
      role: Role.SUPER_ADMIN,
      isActive: true,
      mustChangePassword: false,
    },
    select: {
      id: true,
      name: true,
      email: true,
      identifier: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: superAdmin.id,
      action: "SEED_SUPER_ADMIN",
      entity: "User",
      entityId: String(superAdmin.id),
      meta: {
        email: superAdmin.email,
        role: superAdmin.role,
      },
      ip: "127.0.0.1",
    },
  });

  console.info(
    `[db:seed] Akun SUPER_ADMIN berhasil disinkronkan: ${superAdmin.email} (ID: ${superAdmin.id}, Role: ${superAdmin.role})`
  );

  // Idempotent upsert untuk akun peran inti dashboard (Admin, Pimpinan, Dosen, Mahasiswa)
  const coreRolePasswordHash = await bcrypt.hash("FhUpb@2026", 12);
  const coreRoleAccounts = [
    {
      name: "Admin Fakultas FH UPB",
      email: "admin@pelitabangsa.ac.id",
      identifier: "ADM-FHUPB-000",
      role: Role.ADMIN,
    },
    {
      name: "Pimpinan / Dekan FH UPB",
      email: "dekan@pelitabangsa.ac.id",
      identifier: "PIM-FHUPB-001",
      role: Role.DEKAN,
    },
    {
      name: "Dosen FH UPB",
      email: "dosen@pelitabangsa.ac.id",
      identifier: "DSN-FHUPB-001",
      role: Role.DOSEN,
    },
    {
      name: "Mahasiswa FH UPB",
      email: "mahasiswa@pelitabangsa.ac.id",
      identifier: "MHS-FHUPB-001",
      role: Role.MAHASISWA,
    },
  ];

  for (const account of coreRoleAccounts) {
    if (account.email === SEED_ADMIN_EMAIL) continue;

    const syncedUser = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        identifier: account.identifier,
        passwordHash: coreRolePasswordHash,
        role: account.role,
        isActive: true,
        mustChangePassword: false,
        failedLoginCount: 0,
        lockedUntil: null,
      },
      create: {
        name: account.name,
        email: account.email,
        identifier: account.identifier,
        passwordHash: coreRolePasswordHash,
        role: account.role,
        isActive: true,
        mustChangePassword: false,
      },
      select: {
        id: true,
        email: true,
        role: true,
      },
    });

    console.info(
      `[db:seed] Akun ${syncedUser.role} tersinkron: ${syncedUser.email} (ID: ${syncedUser.id})`
    );
  }

  // Idempotent seed untuk Periode & Struktural Kepemimpinan jika masih kosong
  const leadershipCount = await prisma.leadershipPeriod.count();
  if (leadershipCount === 0) {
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

    await prisma.leadershipPeriod.create({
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

    await prisma.leadershipPeriod.create({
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

    await prisma.leadershipPeriod.create({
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

    await prisma.leadershipPeriod.create({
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

    await prisma.leadershipPeriod.create({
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

    console.info("[db:seed] 5 periode kepemimpinan (masa FEBIS hingga sekarang) berhasil diinisialisasi.");
  }

  // Idempotent seed untuk 4 placeholder Fasilitas Kampus jika masih kosong
  const facilityCount = await prisma.facility.count();
  if (facilityCount === 0) {
    const placeholderDescription =
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

    await prisma.facility.createMany({
      data: [
        {
          name: "Fasilitas Laboratorium (Placeholder)",
          category: "Umum",
          description: placeholderDescription,
          imageUrl: "",
          location: "Lorem Ipsum, Gedung A Lt. X",
          capacity: "XX Orang",
          order: 1,
          isPublished: true,
        },
        {
          name: "Fasilitas Perpustakaan (Placeholder)",
          category: "Umum",
          description: placeholderDescription,
          imageUrl: "",
          location: "Lorem Ipsum, Gedung A Lt. X",
          capacity: "XX Orang",
          order: 2,
          isPublished: true,
        },
        {
          name: "Fasilitas Ruang Mediasi (Placeholder)",
          category: "Umum",
          description: placeholderDescription,
          imageUrl: "",
          location: "Lorem Ipsum, Gedung A Lt. X",
          capacity: "XX Orang",
          order: 3,
          isPublished: true,
        },
        {
          name: "Fasilitas Umum Kampus (Placeholder)",
          category: "Umum",
          description: placeholderDescription,
          imageUrl: "",
          location: "Lorem Ipsum, Gedung A Lt. X",
          capacity: "XX Orang",
          order: 4,
          isPublished: true,
        },
      ],
    });

    console.info("[db:seed] 4 placeholder fasilitas kampus berhasil diinisialisasi.");
  }
}

main()
  .catch((error) => {
    console.error("[db:seed] Gagal menjalankan seed:", error instanceof Error ? error.message : "Unknown error");
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

