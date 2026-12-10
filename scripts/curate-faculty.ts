import { PrismaClient, FacultyCategory } from "@prisma/client";
import { createRequire } from "module";
import path from "path";

const require = createRequire(import.meta.url);
const XLSX = require("xlsx") as typeof import("xlsx");

const prisma = new PrismaClient();

const EXCEL_PATH = path.join(
  process.cwd(),
  "prisma",
  "data",
  "Pendataan Dosen Mengajar Fakultas Hukum.xlsx"
);

interface ExcelFacultyRow {
  sheet: string;
  rowNumber: number;
  fullName: string;
  baseName: string;
  nidn: string | null;
  functionalRank: string | null;
  employmentType: "DOSEN_TETAP" | "DOSEN_TIDAK_TETAP";
  academicNote: string | null;
  keterangan: string | null;
}

/**
 * Menghapus gelar depan (Prof., Dr., Drs., Hj., H., R.R., dll.) dan semua gelar belakang setelah koma,
 * lalu menormalisasi spasi dan huruf kecil untuk pencocokan nama inti.
 */
export function extractBaseName(fullName: string): string {
  if (!fullName) return "";

  // 1. Ambil bagian sebelum koma pertama (hapus gelar belakang seperti , S.H., M.H., CM., dll.)
  let name = fullName.split(",")[0].trim();

  // 2. Tangani kasus tanpa spasi setelah titik pada gelar depan (misal "R.R.Wening", "Dr.Hj.")
  name = name.replace(/(^|\s)(r\.r\.)(?=[a-z])/gi, "$1$2 ");

  // Hapus gelar depan berulang kali (wajib diikuti spasi agar tidak memotong huruf awal nama seperti "Harinanto")
  const prefixPattern =
    /^(prof\.?|dr\.?|drs\.?|dra\.?|ir\.?|kh\.?|hj\.?|h\.?|r\.?r\.?)\s+/i;

  let prev = "";
  while (prev !== name) {
    prev = name;
    name = name.replace(prefixPattern, "").trim();
  }

  // 3. Normalisasi titik, tanda baca ringan, dan spasi ganda
  return name
    .replace(/\./g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Alias pencocokan untuk nama pendek di DB yang sudah ada agar tidak membuat duplikat.
 */
const BASE_NAME_ALIASES: Record<string, string> = {
  "harinanto s": "harinanto sugiono",
  julius: "julius caesar transon simorangkir",
  "mulyas setya putra": "joddy mulya setya putra",
  "tiara nurafifa": "tiara nurafifa shafeena",
};

function resolveMatchKey(baseName: string): string {
  return BASE_NAME_ALIASES[baseName] || baseName;
}

function detectAcademicNote(
  ws: import("xlsx").WorkSheet,
  rowIndex: number
): string | null {
  const cellB = ws[XLSX.utils.encode_cell({ r: rowIndex, c: 1 })];
  const cellA = ws[XLSX.utils.encode_cell({ r: rowIndex, c: 0 })];
  const rgb = (
    cellB?.s?.fgColor?.rgb ||
    cellB?.s?.bgColor?.rgb ||
    cellA?.s?.fgColor?.rgb ||
    cellA?.s?.bgColor?.rgb ||
    ""
  ).toUpperCase();

  // Hijau (C5E0B4 / E2F0D9) = Studi Lanjut
  if (rgb === "C5E0B4" || rgb === "E2F0D9") {
    return "Studi Lanjut";
  }
  // Peach / Kuning-Oranye (FFE699 / FBE5D6) = Doktor
  if (rgb === "FFE699" || rgb === "FBE5D6") {
    return "Doktor";
  }
  return null;
}

function parseExcel(): ExcelFacultyRow[] {
  const wb = XLSX.readFile(EXCEL_PATH, { cellStyles: true });
  const results: ExcelFacultyRow[] = [];

  const targetSheets: Array<{
    name: string;
    employmentType: "DOSEN_TETAP" | "DOSEN_TIDAK_TETAP";
  }> = [
    { name: "Data Dosen Tetap FH", employmentType: "DOSEN_TETAP" },
    { name: "Data Dosen Tidak Tetap", employmentType: "DOSEN_TIDAK_TETAP" },
  ];

  for (const target of targetSheets) {
    const ws = wb.Sheets[target.name];
    if (!ws) {
      console.warn(`⚠️ Sheet "${target.name}" tidak ditemukan di Excel.`);
      continue;
    }

    const rows = XLSX.utils.sheet_to_json<string[]>(ws, {
      header: 1,
      raw: false,
      defval: "",
    });

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      const noStr = String(row[0] ?? "").trim();
      const rawName = String(row[1] ?? "").trim();

      // Hanya proses baris data bernomor urut (1, 2, 3, ...) dengan Nama Dosen terisi
      if (!/^\d+$/.test(noStr) || !rawName) continue;

      const cleanName = rawName.replace(/\s+/g, " ").replace(/,\s*$/, "").trim();
      const nidnRaw = String(row[2] ?? "").trim();
      const rankRaw = String(row[3] ?? "").trim();
      const ketRaw = String(row[4] ?? "").trim();

      const academicNote =
        target.employmentType === "DOSEN_TETAP"
          ? detectAcademicNote(ws, r)
          : null;

      results.push({
        sheet: target.name,
        rowNumber: r + 1,
        fullName: cleanName,
        baseName: extractBaseName(cleanName),
        nidn: nidnRaw && nidnRaw !== "-" ? nidnRaw : null,
        functionalRank: rankRaw && rankRaw !== "-" ? rankRaw : null,
        employmentType: target.employmentType,
        academicNote,
        keterangan: ketRaw || null,
      });
    }
  }

  return results;
}

async function main() {
  const isApply = process.argv.includes("--apply");
  const modeLabel = isApply ? "APPLY (WRITE TO DB)" : "DRY-RUN (PREVIEW ONLY)";

  console.log("============================================================");
  console.log(`  KURASI & SINKRONISASI DATA DOSEN FH UPB — ${modeLabel}`);
  console.log("============================================================\n");

  const excelRows = parseExcel();
  console.log(
    `📄 Total baris terbaca dari Excel: ${excelRows.length} (${
      excelRows.filter((r) => r.employmentType === "DOSEN_TETAP").length
    } Dosen Tetap, ${
      excelRows.filter((r) => r.employmentType === "DOSEN_TIDAK_TETAP").length
    } Dosen Tidak Tetap)\n`
  );

  const dbFaculty = await prisma.faculty.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      leadershipMembers: { select: { id: true } },
    },
  });
  console.log(`🗄️  Total record Faculty di database saat ini: ${dbFaculty.length}\n`);

  // Index DB records by resolved base name (bisa lebih dari 1 record per nama, misal STRUKTURAL + DOSEN)
  const dbByKey = new Map<string, typeof dbFaculty>();
  for (const rec of dbFaculty) {
    const key = resolveMatchKey(extractBaseName(rec.name));
    const list = dbByKey.get(key) || [];
    list.push(rec);
    dbByKey.set(key, list);
  }

  const matchedDbIds = new Set<number>();
  const toUpdate: Array<{
    dbRecord: (typeof dbFaculty)[number];
    excel: ExcelFacultyRow;
  }> = [];
  const toCreate: ExcelFacultyRow[] = [];

  for (const excel of excelRows) {
    const key = resolveMatchKey(excel.baseName);
    const matches = dbByKey.get(key);

    if (matches && matches.length > 0) {
      for (const dbRecord of matches) {
        matchedDbIds.add(dbRecord.id);
        toUpdate.push({ dbRecord, excel });
      }
    } else {
      toCreate.push(excel);
    }
  }

  const unmatchedDb = dbFaculty.filter((rec) => !matchedDbIds.has(rec.id));

  // Laporan UPDATE
  console.log(`✅ COCOK & AKAN DI-UPDATE (${toUpdate.length} record DB):`);
  for (const { dbRecord, excel } of toUpdate) {
    console.log(
      `   [ID #${dbRecord.id} | ${dbRecord.category}] "${dbRecord.name}" -> "${excel.fullName}"`
    );
    console.log(
      `      NIDN/NUPTK: ${excel.nidn ?? "-"} | Jabatan: ${
        excel.functionalRank ?? "-"
      } | Status: ${excel.employmentType}${
        excel.academicNote ? ` | Catatan: ${excel.academicNote}` : ""
      } | Foto: ${dbRecord.profileImage ?? "(kosong)"} (tetap)`
    );
  }

  // Laporan CREATE
  console.log(`\n➕ BARU & AKAN DITAMBAHKAN (${toCreate.length} dosen):`);
  for (const excel of toCreate) {
    console.log(
      `   [${excel.sheet}] "${excel.fullName}" | NIDN: ${
        excel.nidn ?? "-"
      } | Jabatan: ${excel.functionalRank ?? "-"} | Status: ${
        excel.employmentType
      }${excel.academicNote ? ` | Catatan: ${excel.academicNote}` : ""}`
    );
  }

  // Laporan UNMATCHED DB
  console.log(
    `\n⚠️  RECORD DB TIDAK DITEMUKAN DI EXCEL (${unmatchedDb.length} record — TIDAK DIHAPUS):`
  );
  if (unmatchedDb.length === 0) {
    console.log("   (Tidak ada — seluruh record DB cocok dengan Excel)");
  } else {
    for (const rec of unmatchedDb) {
      console.log(
        `   [ID #${rec.id} | ${rec.category}] "${rec.name}" (Titles: ${rec.titles})`
      );
    }
  }

  if (!isApply) {
    console.log(
      "\nℹ️  Mode DRY-RUN selesai. Tidak ada perubahan yang ditulis ke database."
    );
    console.log("   Jalankan dengan flag --apply untuk menerapkan perubahan.\n");
    return;
  }

  // Eksekusi APPLY (Anti-Destructive: hanya update & create)
  console.log("\n🚀 Menerapkan perubahan ke database...");
  let updatedCount = 0;
  let createdCount = 0;

  for (const { dbRecord, excel } of toUpdate) {
    const cleanNip =
      dbRecord.nip && dbRecord.nip.startsWith("FHUPB-") ? null : dbRecord.nip;

    await prisma.faculty.update({
      where: { id: dbRecord.id },
      data: {
        name: excel.fullName,
        nip: cleanNip,
        nidn: excel.nidn,
        functionalRank: excel.functionalRank,
        employmentType: excel.employmentType,
        academicNote: excel.academicNote,
      },
    });
    updatedCount++;
  }

  const maxOrderAgg = await prisma.faculty.aggregate({
    _max: { displayOrder: true },
  });
  let nextOrder = (maxOrderAgg._max.displayOrder ?? 0) + 1;

  for (const excel of toCreate) {
    await prisma.faculty.create({
      data: {
        name: excel.fullName,
        titles:
          excel.employmentType === "DOSEN_TIDAK_TETAP"
            ? "Dosen Tidak Tetap Fakultas Hukum"
            : "Dosen Fakultas Hukum",
        nip: null,
        nidn: excel.nidn,
        functionalRank: excel.functionalRank,
        employmentType: excel.employmentType,
        academicNote: excel.academicNote,
        specialization:
          excel.employmentType === "DOSEN_TIDAK_TETAP"
            ? "Dosen Tidak Tetap Fakultas Hukum Universitas Pelita Bangsa"
            : "Dosen Fakultas Hukum Universitas Pelita Bangsa",
        bioQuote: "",
        profileImage: null,
        category: FacultyCategory.DOSEN,
        displayOrder: nextOrder++,
        isActive: true,
      },
    });
    createdCount++;
  }

  console.log(
    `\n✨ Selesai! Updated: ${updatedCount} record, Created: ${createdCount} record. Foto & relasi tetap utuh.`
  );
}

main()
  .catch((err) => {
    console.error("❌ Gagal menjalankan kurasi:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
