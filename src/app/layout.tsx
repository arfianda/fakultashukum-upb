import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AdmissionProvider } from "@/context/AdmissionContext";
import { RootShell } from "@/components/layout/RootShell";
import { auth } from "@/auth";

const playfair = localFont({
  src: [
    {
      path: "./fonts/playfair-display-latin.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "./fonts/playfair-display-italic-latin.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-playfair",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "300 700",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Fakultas Hukum UPB",
    default: "Fakultas Hukum Universitas Pelita Bangsa | Integritas & Keadilan",
  },
  description:
    "Portal Resmi Fakultas Hukum Universitas Pelita Bangsa. Menyelenggarakan pendidikan Sarjana Hukum (S.H.) berstandar keunggulan akademik, kemahiran litigasi ruang sidang, riset yurisprudensi, dan advokasi keadilan publik.",
  keywords: [
    "Fakultas Hukum UPB",
    "Universitas Pelita Bangsa",
    "Ilmu Hukum",
    "Sarjana Hukum Cikarang Bekasi",
    "Peradilan Semu",
    "Hukum Bisnis",
    "Klinik Bantuan Hukum",
  ],
  authors: [{ name: "Fakultas Hukum Universitas Pelita Bangsa" }],
  openGraph: {
    title: "Fakultas Hukum Universitas Pelita Bangsa",
    description: "Membentuk Pemimpin Hukum Berintegritas dan Berkeadilan Global",
    url: "https://hukum.pelitabangsa.ac.id",
    siteName: "Fakultas Hukum UPB",
    locale: "id_ID",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="id" className={`${playfair.variable} ${inter.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col font-sans bg-[#F6F5F2] text-[#181A18] antialiased">
        <AdmissionProvider>
          <RootShell session={session}>{children}</RootShell>
        </AdmissionProvider>
      </body>
    </html>
  );
}
