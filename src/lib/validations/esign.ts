import { z } from "zod";

export const DOCUMENT_SIGN_MODES = ["UPLOAD_PDF", "TEMPLATE_GENERATE"] as const;
export type DocumentSignModeType = (typeof DOCUMENT_SIGN_MODES)[number];

export const DOCUMENT_SIGN_STATUSES = [
  "SUBMITTED",
  "REVISION_NEEDED",
  "PENDING_SIGNATURE",
  "SIGNED",
  "REJECTED",
] as const;
export type DocumentSignStatusType = (typeof DOCUMENT_SIGN_STATUSES)[number];

export const SIGNER_ROLE_TARGETS = [
  "DEKAN",
  "KAPRODI",
  "DEKAN_AND_KAPRODI",
] as const;
export type SignerRoleTargetType = (typeof SIGNER_ROLE_TARGETS)[number];

export const SIGNER_SLOTS = ["DEKAN", "KAPRODI"] as const;
export type SignerSlotType = (typeof SIGNER_SLOTS)[number];

export const ESIGN_TEMPLATE_TYPES = [
  "SURAT_AKTIF_KULIAH",
  "SURAT_IZIN_PENELITIAN",
  "SURAT_TUGAS_DOSEN",
] as const;
export type EsignTemplateType = (typeof ESIGN_TEMPLATE_TYPES)[number];

export const qrPositionSchema = z.object({
  page: z.coerce.number().int().min(1).max(200).default(1),
  x: z.coerce.number().min(0).max(2000).default(420),
  y: z.coerce.number().min(0).max(2000).default(80),
});

export type QrPositionInput = z.infer<typeof qrPositionSchema>;

export const suratAktifKuliahSchema = z.object({
  nama: z.string().trim().min(2, "Nama mahasiswa wajib diisi").max(150),
  nim: z.string().trim().min(3, "NIM wajib diisi").max(50),
  semester: z.string().trim().min(1, "Semester wajib diisi").max(40),
  keperluan: z.string().trim().min(3, "Keperluan surat wajib diisi").max(500),
  programStudi: z.string().trim().max(120).optional().default("Ilmu Hukum (S1)"),
  tahunAkademik: z.string().trim().max(40).optional(),
});

export const suratIzinPenelitianSchema = z.object({
  nama: z.string().trim().min(2, "Nama mahasiswa wajib diisi").max(150),
  nim: z.string().trim().min(3, "NIM wajib diisi").max(50),
  judulPenelitian: z
    .string()
    .trim()
    .min(5, "Judul penelitian wajib diisi")
    .max(500),
  instansiTujuan: z
    .string()
    .trim()
    .min(2, "Instansi tujuan wajib diisi")
    .max(250),
  programStudi: z.string().trim().max(120).optional().default("Ilmu Hukum (S1)"),
  waktuPelaksanaan: z.string().trim().max(120).optional(),
});

export const suratTugasDosenSchema = z.object({
  namaDosen: z.string().trim().min(2, "Nama dosen wajib diisi").max(150),
  nidn: z.string().trim().min(3, "NIDN wajib diisi").max(50),
  namaKegiatan: z
    .string()
    .trim()
    .min(3, "Nama kegiatan wajib diisi")
    .max(500),
  tanggalTempat: z
    .string()
    .trim()
    .min(3, "Tanggal & tempat kegiatan wajib diisi")
    .max(250),
  jabatanFungsional: z.string().trim().max(120).optional(),
  keterangan: z.string().trim().max(400).optional(),
});

export type SuratAktifKuliahData = z.infer<typeof suratAktifKuliahSchema>;
export type SuratIzinPenelitianData = z.infer<typeof suratIzinPenelitianSchema>;
export type SuratTugasDosenData = z.infer<typeof suratTugasDosenSchema>;

export function validateTemplateData(
  templateType: string,
  rawData: unknown
):
  | { success: true; templateType: EsignTemplateType; data: Record<string, string> }
  | { success: false; error: string } {
  switch (templateType) {
    case "SURAT_AKTIF_KULIAH": {
      const parsed = suratAktifKuliahSchema.safeParse(rawData);
      if (!parsed.success) {
        return {
          success: false,
          error:
            parsed.error.issues[0]?.message ||
            "Isian template Surat Aktif Kuliah tidak valid.",
        };
      }
      return {
        success: true,
        templateType: "SURAT_AKTIF_KULIAH",
        data: Object.fromEntries(
          Object.entries(parsed.data).filter(([, v]) => v !== undefined)
        ) as Record<string, string>,
      };
    }
    case "SURAT_IZIN_PENELITIAN": {
      const parsed = suratIzinPenelitianSchema.safeParse(rawData);
      if (!parsed.success) {
        return {
          success: false,
          error:
            parsed.error.issues[0]?.message ||
            "Isian template Surat Izin Penelitian tidak valid.",
        };
      }
      return {
        success: true,
        templateType: "SURAT_IZIN_PENELITIAN",
        data: Object.fromEntries(
          Object.entries(parsed.data).filter(([, v]) => v !== undefined)
        ) as Record<string, string>,
      };
    }
    case "SURAT_TUGAS_DOSEN": {
      const parsed = suratTugasDosenSchema.safeParse(rawData);
      if (!parsed.success) {
        return {
          success: false,
          error:
            parsed.error.issues[0]?.message ||
            "Isian template Surat Tugas Dosen tidak valid.",
        };
      }
      return {
        success: true,
        templateType: "SURAT_TUGAS_DOSEN",
        data: Object.fromEntries(
          Object.entries(parsed.data).filter(([, v]) => v !== undefined)
        ) as Record<string, string>,
      };
    }
    default:
      return {
        success: false,
        error:
          "Jenis template tidak dikenali. Gunakan SURAT_AKTIF_KULIAH, SURAT_IZIN_PENELITIAN, atau SURAT_TUGAS_DOSEN.",
      };
  }
}

export const verifyRequestSchema = z
  .object({
    action: z.enum(["APPROVE_TO_SIGNER", "REQUEST_REVISION"]),
    documentNumber: z.string().trim().max(120).optional().nullable(),
    notes: z.string().trim().max(2000).optional().nullable(),
    qrPosition: qrPositionSchema.optional(),
    kaprodiQrPosition: qrPositionSchema.optional(),
  })
  .superRefine((val, ctx) => {
    if (
      val.action === "REQUEST_REVISION" &&
      (!val.notes || val.notes.trim().length < 3)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Catatan revisi wajib diisi minimal 3 karakter.",
        path: ["notes"],
      });
    }
  });

export const signRequestSchema = z
  .object({
    action: z.enum(["SIGN", "REJECT"]).default("SIGN"),
    password: z.string().max(120).optional(),
    notes: z.string().trim().max(2000).optional().nullable(),
    qrPosition: qrPositionSchema.optional(),
    signerSlot: z.enum(SIGNER_SLOTS).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.action === "SIGN" && (!val.password || val.password.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Kata sandi akun penandatangan wajib diisi sebelum mengeksekusi TTE.",
        path: ["password"],
      });
    }
    if (
      val.action === "REJECT" &&
      (!val.notes || val.notes.trim().length < 3)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Alasan penolakan wajib diisi minimal 3 karakter.",
        path: ["notes"],
      });
    }
  });

export function getSignerRoleTitle(target: SignerRoleTargetType | string): string {
  if (target === "KAPRODI") {
    return "Ketua Program Studi Ilmu Hukum";
  }
  if (target === "DEKAN_AND_KAPRODI") {
    return "Dekan & Ketua Program Studi Ilmu Hukum";
  }
  return "Dekan Fakultas Hukum";
}
