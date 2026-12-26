import crypto from "crypto";
import { readFile } from "fs/promises";
import path from "path";
import {
  PDFDocument,
  PDFFont,
  PDFPage,
  PageSizes,
  StandardFonts,
  rgb,
} from "pdf-lib";
import QRCode from "qrcode";
import {
  getSignerRoleTitle,
  type EsignTemplateType,
  type QrPositionInput,
  type SignerRoleTargetType,
} from "@/lib/validations/esign";

const MAROON = rgb(0.443, 0.035, 0.071); // #710912
const GOLD = rgb(0.761, 0.553, 0.224); // #C28D39
const INK = rgb(0.065, 0.065, 0.065); // #111111
const MUTED = rgb(0.35, 0.3, 0.27); // #594D45
const BORDER = rgb(0.875, 0.835, 0.765); // #DFD5C3
const LIGHT_BG = rgb(0.988, 0.98, 0.965); // #FCFAF6
const CREAM_HEADER = rgb(0.968, 0.949, 0.914); // #F7F2E9
const WHITE = rgb(1, 1, 1);

/**
 * Normalizes text for StandardFonts WinAnsi encoding so PDF generation
 * never fails on curly quotes, em-dashes, or unsupported Unicode symbols.
 */
function sanitizePdfText(input: string | null | undefined): string {
  if (!input) return "";
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/\r\n/g, "\n")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, " ")
    .trim();
}

function formatIndonesianDate(date: Date): string {
  return date.toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function wrapTextToLines(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const safe = sanitizePdfText(text);
  if (!safe) return [""];

  const paragraphs = safe.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${currentLine} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
  }

  return lines;
}

function drawWrappedBlock(
  page: PDFPage,
  text: string,
  options: {
    x: number;
    y: number;
    maxWidth: number;
    font: PDFFont;
    size: number;
    lineHeight?: number;
    color?: ReturnType<typeof rgb>;
  }
): number {
  const lineHeight = options.lineHeight ?? options.size * 1.5;
  const lines = wrapTextToLines(
    text,
    options.font,
    options.size,
    options.maxWidth
  );
  let cursorY = options.y;

  for (const line of lines) {
    if (line) {
      page.drawText(line, {
        x: options.x,
        y: cursorY,
        size: options.size,
        font: options.font,
        color: options.color ?? INK,
      });
    }
    cursorY -= lineHeight;
  }

  return cursorY;
}

export interface GenerateTemplatePdfInput {
  templateType: EsignTemplateType | string;
  templateData: Record<string, unknown>;
  documentNumber?: string | null;
  signerRoleTarget?: SignerRoleTargetType | string;
  trackingCode?: string | null;
  issuedDate?: Date;
}

interface TemplateContentSpec {
  heading: string;
  openingParagraph: string;
  rows: Array<{ label: string; value: string }>;
  closingParagraph: string;
}

function buildTemplateSpec(
  templateType: string,
  data: Record<string, unknown>,
  signerTitle: string
): TemplateContentSpec {
  const str = (key: string, fallback = "-") => {
    const val = data[key];
    return typeof val === "string" && val.trim() ? val.trim() : fallback;
  };

  switch (templateType) {
    case "SURAT_AKTIF_KULIAH":
      return {
        heading: "SURAT KETERANGAN AKTIF KULIAH",
        openingParagraph: `Yang bertanda tangan di bawah ini, ${signerTitle} Universitas Pelita Bangsa, dengan ini menerangkan dengan sebenarnya bahwa mahasiswa berikut:`,
        rows: [
          { label: "Nama Lengkap", value: str("nama") },
          { label: "Nomor Induk Mahasiswa", value: str("nim") },
          {
            label: "Fakultas / Program Studi",
            value: `Hukum / ${str("programStudi", "Ilmu Hukum (S1)")}`,
          },
          { label: "Semester Berjalan", value: str("semester") },
          ...(data.tahunAkademik
            ? [{ label: "Tahun Akademik", value: str("tahunAkademik") }]
            : []),
          { label: "Keperluan Surat", value: str("keperluan") },
        ],
        closingParagraph:
          "Adalah benar terdaftar sebagai mahasiswa aktif pada Program Studi Ilmu Hukum Fakultas Hukum Universitas Pelita Bangsa pada tahun akademik tersebut dan berkelakuan baik. Demikian surat keterangan ini diterbitkan agar dapat dipergunakan sebagaimana mestinya.",
      };

    case "SURAT_IZIN_PENELITIAN":
      return {
        heading: "SURAT PENGANTAR & IZIN PENELITIAN",
        openingParagraph: `Dengan hormat, ${signerTitle} Universitas Pelita Bangsa bersama ini memohon izin serta fasilitasi pengumpulan data penelitian hukum bagi mahasiswa kami:`,
        rows: [
          { label: "Nama Mahasiswa", value: str("nama") },
          { label: "Nomor Induk Mahasiswa", value: str("nim") },
          {
            label: "Program Studi",
            value: str("programStudi", "Ilmu Hukum (S1)"),
          },
          { label: "Instansi / Lembaga Tujuan", value: str("instansiTujuan") },
          { label: "Judul Penelitian", value: str("judulPenelitian") },
          ...(data.waktuPelaksanaan
            ? [{ label: "Waktu Pelaksanaan", value: str("waktuPelaksanaan") }]
            : []),
        ],
        closingParagraph:
          "Kegiatan penelitian ini merupakan bagian dari penyusunan tugas akhir akademik mahasiswa yang bersangkutan, dan seluruh data yang diperoleh semata-mata digunakan untuk kepentingan ilmiah. Atas perhatian dan kerja sama Bapak/Ibu, kami sampaikan terima kasih.",
      };

    case "SURAT_TUGAS_DOSEN":
      return {
        heading: "SURAT TUGAS DOSEN",
        openingParagraph: `Dalam rangka pelaksanaan Tri Dharma Perguruan Tinggi, ${signerTitle} Universitas Pelita Bangsa dengan ini menugaskan kepada tenaga pendidik berikut:`,
        rows: [
          { label: "Nama Dosen", value: str("namaDosen") },
          { label: "NIDN", value: str("nidn") },
          ...(data.jabatanFungsional
            ? [{ label: "Jabatan Fungsional", value: str("jabatanFungsional") }]
            : []),
          { label: "Nama Kegiatan / Penugasan", value: str("namaKegiatan") },
          { label: "Tanggal & Tempat", value: str("tanggalTempat") },
          ...(data.keterangan
            ? [{ label: "Keterangan Tambahan", value: str("keterangan") }]
            : []),
        ],
        closingParagraph:
          "Demikian surat tugas ini diterbitkan untuk dilaksanakan dengan penuh tanggung jawab, serta melaporkan hasil pelaksanaannya kepada Pimpinan Fakultas Hukum Universitas Pelita Bangsa.",
      };

    default:
      return {
        heading: "SURAT KETERANGAN RESMI FAKULTAS",
        openingParagraph: `Yang bertanda tangan di bawah ini, ${signerTitle} Universitas Pelita Bangsa, menerangkan rincian dokumen sebagai berikut:`,
        rows: Object.entries(data).map(([k, v]) => ({
          label: k,
          value: String(v ?? "-"),
        })),
        closingParagraph:
          "Demikian surat ini diterbitkan untuk dipergunakan sebagaimana mestinya.",
      };
  }
}

/**
 * Generates an A4 institutional PDF document with refined Kop Surat
 * of Fakultas Hukum Universitas Pelita Bangsa and structured data card.
 */
export async function generateTemplatePdf(
  input: GenerateTemplatePdfInput
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage(PageSizes.A4); // 595.28 x 841.89
  const { width, height } = page.getSize();

  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontSans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const marginX = 58;
  const contentWidth = width - marginX * 2;
  const signerTarget = input.signerRoleTarget || "DEKAN";
  const signerTitle = getSignerRoleTitle(signerTarget);
  const spec = buildTemplateSpec(
    input.templateType,
    input.templateData,
    signerTitle
  );

  // Subtle top institutional accent bar
  page.drawRectangle({
    x: 0,
    y: height - 8,
    width,
    height: 8,
    color: MAROON,
  });

  // 1. Official Kop Surat (Letterhead)
  let logoDrawn = false;
  try {
    const logoPath = path.join(process.cwd(), "public", "images", "logo-upb.png");
    const logoBytes = await readFile(logoPath);
    const logoImg = await pdfDoc.embedPng(logoBytes);
    page.drawImage(logoImg, {
      x: marginX,
      y: height - 116,
      width: 60,
      height: 60,
    });
    logoDrawn = true;
  } catch {
    logoDrawn = false;
  }

  const headerLeft = logoDrawn ? marginX + 70 : marginX;
  const headerCenterX = (headerLeft + (width - marginX)) / 2;

  const drawCenteredHeader = (
    text: string,
    y: number,
    font: PDFFont,
    size: number,
    color = INK
  ) => {
    const safe = sanitizePdfText(text);
    const textWidth = font.widthOfTextAtSize(safe, size);
    page.drawText(safe, {
      x: headerCenterX - textWidth / 2,
      y,
      size,
      font,
      color,
    });
  };

  drawCenteredHeader(
    "YAYASAN PELITA BANGSA",
    height - 52,
    fontSansBold,
    8.5,
    MUTED
  );
  drawCenteredHeader(
    "UNIVERSITAS PELITA BANGSA",
    height - 67,
    fontSerifBold,
    13,
    INK
  );
  drawCenteredHeader(
    "FAKULTAS HUKUM",
    height - 86,
    fontSerifBold,
    17,
    MAROON
  );
  drawCenteredHeader(
    "Program Studi Ilmu Hukum (S1) - Terakreditasi",
    height - 100,
    fontSansBold,
    8.8,
    MUTED
  );
  drawCenteredHeader(
    "Jl. Inspeksi Kalimalang No. 9, Cibatu, Cikarang Selatan, Kab. Bekasi 17530",
    height - 112,
    fontSans,
    7.8,
    MUTED
  );
  drawCenteredHeader(
    "Laman: hukum.pelitabangsa.ac.id  |  Surel: hukum@pelitabangsa.ac.id",
    height - 123,
    fontSans,
    7.8,
    MUTED
  );

  // Double horizontal Kop rule
  page.drawLine({
    start: { x: marginX, y: height - 133 },
    end: { x: width - marginX, y: height - 133 },
    thickness: 2.2,
    color: MAROON,
  });
  page.drawLine({
    start: { x: marginX, y: height - 137 },
    end: { x: width - marginX, y: height - 137 },
    thickness: 0.8,
    color: GOLD,
  });

  // 2. Document Title & Letter Number
  let cursorY = height - 174;
  const headingText = sanitizePdfText(spec.heading);
  const headingWidth = fontSerifBold.widthOfTextAtSize(headingText, 13.5);
  const headingX = (width - headingWidth) / 2;

  page.drawText(headingText, {
    x: headingX,
    y: cursorY,
    size: 13.5,
    font: fontSerifBold,
    color: INK,
  });
  page.drawLine({
    start: { x: headingX, y: cursorY - 3.5 },
    end: { x: headingX + headingWidth, y: cursorY - 3.5 },
    thickness: 1,
    color: MAROON,
  });

  cursorY -= 20;
  const numberLabel = sanitizePdfText(
    `Nomor : ${
      input.documentNumber?.trim()
        ? input.documentNumber.trim()
        : "[Menunggu Penomoran Admin]"
    }`
  );
  const numWidth = fontSansBold.widthOfTextAtSize(numberLabel, 9.8);
  page.drawText(numberLabel, {
    x: (width - numWidth) / 2,
    y: cursorY,
    size: 9.8,
    font: fontSansBold,
    color: input.documentNumber?.trim() ? MAROON : MUTED,
  });

  // 3. Opening Paragraph
  cursorY -= 34;
  cursorY = drawWrappedBlock(page, spec.openingParagraph, {
    x: marginX,
    y: cursorY,
    maxWidth: contentWidth,
    font: fontSerif,
    size: 11,
    lineHeight: 17,
  });

  // 4. Structured Data Card Box
  cursorY -= 12;
  const boxPaddingX = 16;
  const boxPaddingY = 14;
  const labelX = marginX + boxPaddingX;
  const colonX = marginX + 162;
  const valueX = marginX + 174;
  const valueMaxWidth = width - marginX - boxPaddingX - valueX;

  const rowMetrics = spec.rows.map((row) => {
    const valLines = wrapTextToLines(
      row.value || "-",
      fontSerifBold,
      10.8,
      valueMaxWidth
    );
    const rowHeight = Math.max(1, valLines.length) * 15.5 + 6;
    return { ...row, valLines, rowHeight };
  });

  const totalCardHeight =
    boxPaddingY * 2 +
    rowMetrics.reduce((acc, r) => acc + r.rowHeight, 0) -
    4;
  const cardTopY = cursorY;
  const cardBottomY = cardTopY - totalCardHeight;

  page.drawRectangle({
    x: marginX,
    y: cardBottomY,
    width: contentWidth,
    height: totalCardHeight,
    color: LIGHT_BG,
    borderColor: BORDER,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: marginX,
    y: cardBottomY,
    width: 3.2,
    height: totalCardHeight,
    color: MAROON,
  });

  let rowY = cardTopY - boxPaddingY - 9;
  for (let idx = 0; idx < rowMetrics.length; idx++) {
    const row = rowMetrics[idx];
    page.drawText(sanitizePdfText(row.label), {
      x: labelX,
      y: rowY,
      size: 10.5,
      font: fontSerif,
      color: MUTED,
    });
    page.drawText(":", {
      x: colonX,
      y: rowY,
      size: 10.5,
      font: fontSerif,
      color: MUTED,
    });

    let lineY = rowY;
    for (const line of row.valLines) {
      if (line) {
        page.drawText(line, {
          x: valueX,
          y: lineY,
          size: 10.8,
          font: fontSerifBold,
          color: INK,
        });
      }
      lineY -= 15.5;
    }

    if (idx < rowMetrics.length - 1) {
      const dividerY = rowY - (row.rowHeight - 9);
      page.drawLine({
        start: { x: labelX, y: dividerY },
        end: { x: width - marginX - boxPaddingX, y: dividerY },
        thickness: 0.4,
        color: CREAM_HEADER,
      });
    }

    rowY -= row.rowHeight;
  }

  cursorY = cardBottomY - 22;

  // 5. Closing Paragraph
  cursorY = drawWrappedBlock(page, spec.closingParagraph, {
    x: marginX,
    y: cursorY,
    maxWidth: contentWidth,
    font: fontSerif,
    size: 11,
    lineHeight: 17,
  });

  // 6. Signature Block Area (Single vs Dual Dekan & Kaprodi)
  const sigHeaderY = Math.max(198, Math.min(cursorY - 24, 245));
  const dateStr = formatIndonesianDate(input.issuedDate ?? new Date());

  if (signerTarget === "DEKAN_AND_KAPRODI") {
    // Left: Kaprodi
    const leftSigX = marginX;
    page.drawText("Mengetahui,", {
      x: leftSigX,
      y: sigHeaderY,
      size: 10.5,
      font: fontSerif,
      color: INK,
    });
    page.drawText("Ketua Program Studi Ilmu Hukum,", {
      x: leftSigX,
      y: sigHeaderY - 15,
      size: 10.5,
      font: fontSerifBold,
      color: INK,
    });

    // Right: Dekan
    const rightSigX = 345;
    page.drawText(sanitizePdfText(`Bekasi, ${dateStr}`), {
      x: rightSigX,
      y: sigHeaderY,
      size: 10.5,
      font: fontSerif,
      color: INK,
    });
    page.drawText("Dekan Fakultas Hukum,", {
      x: rightSigX,
      y: sigHeaderY - 15,
      size: 10.5,
      font: fontSerifBold,
      color: INK,
    });
  } else {
    const rightSigX = 345;
    page.drawText(sanitizePdfText(`Bekasi, ${dateStr}`), {
      x: rightSigX,
      y: sigHeaderY,
      size: 10.5,
      font: fontSerif,
      color: INK,
    });
    page.drawText(sanitizePdfText(`${signerTitle},`), {
      x: rightSigX,
      y: sigHeaderY - 15,
      size: 10.5,
      font: fontSerifBold,
      color: INK,
    });
  }

  // Footer note on tracking code & verification
  page.drawLine({
    start: { x: marginX, y: 44 },
    end: { x: width - marginX, y: 44 },
    thickness: 0.6,
    color: BORDER,
  });

  const leftFooter = sanitizePdfText(
    "Fakultas Hukum Universitas Pelita Bangsa | Dokumen Elektronik Resmi"
  );
  const rightFooter = sanitizePdfText(
    input.trackingCode ? `Kode: ${input.trackingCode}` : ""
  );

  page.drawText(leftFooter, {
    x: marginX,
    y: 30,
    size: 7.8,
    font: fontSans,
    color: MUTED,
  });

  if (rightFooter) {
    const rw = fontSansBold.widthOfTextAtSize(rightFooter, 7.8);
    page.drawText(rightFooter, {
      x: width - marginX - rw,
      y: 30,
      size: 7.8,
      font: fontSansBold,
      color: MAROON,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

export interface StampSignatureInput {
  pdfBuffer: Buffer | Uint8Array;
  verificationToken: string;
  verificationUrl: string;
  signerName: string;
  signerTitle: string;
  documentNumber?: string | null;
  signedAt: Date;
  qrPosition?: Partial<QrPositionInput> | null;
}

export interface StampSignatureResult {
  pdfBuffer: Buffer;
  documentHash: string;
}

/**
 * Stamps an electronic signature block (QR code pointing to /verifikasi/[token],
 * signer identity, document number, and date) onto the given PDF buffer and returns
 * the final PDF buffer along with its SHA-256 hex digest.
 */
export async function stampElectronicSignature(
  input: StampSignatureInput
): Promise<StampSignatureResult> {
  const pdfDoc = await PDFDocument.load(input.pdfBuffer, {
    ignoreEncryption: true,
  });
  const pages = pdfDoc.getPages();
  if (pages.length === 0) {
    throw new Error("Dokumen PDF tidak memiliki halaman.");
  }

  const requestedPage = Number(input.qrPosition?.page ?? 1);
  const pageIndex = Math.max(
    0,
    Math.min(
      Number.isFinite(requestedPage) ? Math.floor(requestedPage) - 1 : 0,
      pages.length - 1
    )
  );
  const page = pages[pageIndex];
  const { width: pageWidth, height: pageHeight } = page.getSize();

  const fontSans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Generate QR code PNG
  const qrPngBuffer = await QRCode.toBuffer(input.verificationUrl, {
    type: "png",
    width: 240,
    margin: 1,
    errorCorrectionLevel: "M",
    color: {
      dark: "#1B1918",
      light: "#FFFFFF",
    },
  });
  const qrImage = await pdfDoc.embedPng(qrPngBuffer);

  // TTE Stamp container geometry (clamped safely within page margins)
  const boxWidth = 212;
  const boxHeight = 86;
  const safeMargin = 20;

  const rawX = Number(input.qrPosition?.x ?? 420);
  const rawY = Number(input.qrPosition?.y ?? 80);

  const boxX = Math.max(
    safeMargin,
    Math.min(Number.isFinite(rawX) ? rawX : 420, pageWidth - boxWidth - safeMargin)
  );
  const boxY = Math.max(
    safeMargin,
    Math.min(Number.isFinite(rawY) ? rawY : 80, pageHeight - boxHeight - safeMargin)
  );

  // Stamp card background + double accent border
  page.drawRectangle({
    x: boxX,
    y: boxY,
    width: boxWidth,
    height: boxHeight,
    color: LIGHT_BG,
    borderColor: MAROON,
    borderWidth: 0.9,
  });

  page.drawRectangle({
    x: boxX,
    y: boxY + boxHeight - 3,
    width: boxWidth,
    height: 3,
    color: MAROON,
  });

  // QR Code inside left portion of stamp box
  const qrSize = 66;
  const qrX = boxX + 8;
  const qrY = boxY + (boxHeight - 3 - qrSize) / 2;

  page.drawRectangle({
    x: qrX - 1,
    y: qrY - 1,
    width: qrSize + 2,
    height: qrSize + 2,
    color: WHITE,
    borderColor: BORDER,
    borderWidth: 0.5,
  });

  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });

  // Metadata text on right portion of stamp box
  const textX = qrX + qrSize + 8;
  const textMaxWidth = boxX + boxWidth - textX - 7;
  let textY = boxY + boxHeight - 13;

  page.drawText("Ditandatangani secara elektronik oleh:", {
    x: textX,
    y: textY,
    size: 6,
    font: fontSans,
    color: MUTED,
  });
  textY -= 9;

  // Signer name (wrapped up to 2 lines if long)
  const nameLines = wrapTextToLines(
    input.signerName,
    fontSansBold,
    7.2,
    textMaxWidth
  ).slice(0, 2);
  for (const line of nameLines) {
    page.drawText(line, {
      x: textX,
      y: textY,
      size: 7.2,
      font: fontSansBold,
      color: MAROON,
    });
    textY -= 8.8;
  }

  // Signer title
  const titleLines = wrapTextToLines(
    input.signerTitle,
    fontSans,
    6.2,
    textMaxWidth
  ).slice(0, 2);
  for (const line of titleLines) {
    page.drawText(line, {
      x: textX,
      y: textY,
      size: 6.2,
      font: fontSans,
      color: INK,
    });
    textY -= 7.8;
  }

  textY -= 1;
  const docNumText = sanitizePdfText(
    `No: ${input.documentNumber?.trim() || "-"}`
  );
  const docNumLine =
    wrapTextToLines(docNumText, fontSans, 5.8, textMaxWidth)[0] || docNumText;
  page.drawText(docNumLine, {
    x: textX,
    y: Math.max(boxY + 14, textY),
    size: 5.8,
    font: fontSans,
    color: MUTED,
  });

  const dateStr = formatIndonesianDate(input.signedAt);
  page.drawText(sanitizePdfText(`Tgl: ${dateStr}`), {
    x: textX,
    y: Math.max(boxY + 6, textY - 8),
    size: 5.8,
    font: fontSans,
    color: MUTED,
  });

  const finalPdfBytes = await pdfDoc.save();
  const finalBuffer = Buffer.from(finalPdfBytes);
  const documentHash = crypto
    .createHash("sha256")
    .update(finalBuffer)
    .digest("hex");

  return {
    pdfBuffer: finalBuffer,
    documentHash,
  };
}
