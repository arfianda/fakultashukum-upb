"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut as clientSignOut } from "next-auth/react";
import { logoutPublicAction } from "@/lib/actions/auth";
import {
  User,
  Search,
  X,
  Menu,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  ArrowRight,
  GraduationCap,
  BookOpen,
  Briefcase,
  Building2,
  Landmark,
  Newspaper,
  Calendar,
  Info,
  Phone,
  LogIn,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  History,
} from "lucide-react";
import { AudiencePortalModal, AudienceType } from "@/components/AudiencePortalModal";
import { LoginPortalModal } from "@/components/LoginPortalModal";

export function Navbar({ onOpenAdmission }: { onOpenAdmission?: () => void }) {
  return (
    <Suspense fallback={null}>
      <NavbarInner onOpenAdmission={onOpenAdmission} />
    </Suspense>
  );
}

function NavbarInner({ onOpenAdmission }: { onOpenAdmission?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [audienceModalOpen, setAudienceModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [audienceTab, setAudienceTab] = useState<AudienceType>("mahasiswa");
  const [expandedMobileAccordion, setExpandedMobileAccordion] = useState<string | null>(null);

  const navRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<NodeJS.Timeout | null>(null);

  const sessionUser = session?.user;
  const isAuthenticated = Boolean(
    sessionUser && (sessionUser.id || sessionUser.email || sessionUser.name)
  );
  const fullName = sessionUser?.name?.trim() || "Administrator";
  const firstName = fullName.split(/\s+/)[0] || "Admin";
  const userSubtitle =
    sessionUser?.email ||
    (sessionUser?.role ? `@${sessionUser.role.toLowerCase()}` : "Sivitas FH UPB");
  const userRoleLabel = sessionUser?.role || "ADMIN";

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutPublicAction();
      await clientSignOut({ redirect: false });
      await updateSession();
      setAdminMenuOpen(false);
      setMobileMenuOpen(false);
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleOpenAudience = (tab: AudienceType) => {
    if (tab === "mahasiswa" || tab === "dosen" || tab === "staf") {
      handleCloseMenuImmediate();
      setMobileMenuOpen(false);
      router.push("/login");
      return;
    }
    setAudienceTab(tab);
    setAudienceModalOpen(true);
    handleCloseMenuImmediate();
    setMobileMenuOpen(false);
  };

  const clearTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleOpenMenu = (key: string) => {
    clearTimer();
    setAdminMenuOpen(false);
    setActiveMenu(key);
  };

  const handleCloseMenuImmediate = useCallback(() => {
    clearTimer();
    setActiveMenu(null);
  }, [clearTimer]);

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    handleCloseMenuImmediate();
    setMobileMenuOpen(false);

    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
      if (window.location.hash) {
        window.history.pushState(null, "", "/");
      }
    }
  };

  const handleScheduleClose = () => {
    clearTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 220);
  };

  // Close menus on Escape key, click outside, or route change
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (searchOpen) setSearchOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
        if (adminMenuOpen) setAdminMenuOpen(false);
        handleCloseMenuImmediate();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        handleCloseMenuImmediate();
        setAdminMenuOpen(false);
      }
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
      if (activeMenu) {
        handleCloseMenuImmediate();
      }
      if (adminMenuOpen) {
        setAdminMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
      clearTimer();
    };
  }, [searchOpen, mobileMenuOpen, adminMenuOpen, activeMenu, handleCloseMenuImmediate, clearTimer]);

  // Reset menus and drawer on pathname transition
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (activeMenu) setActiveMenu(null);
    if (adminMenuOpen) setAdminMenuOpen(false);
    if (mobileMenuOpen) setMobileMenuOpen(false);
    if (searchOpen) setSearchOpen(false);
  }

  const audienceList: {
    key: AudienceType;
    label: string;
    description: string;
    icon: typeof GraduationCap;
  }[] = [
    {
      key: "mahasiswa",
      label: "Mahasiswa",
      description: "Portal akademik, KRS, dan peradilan semu",
      icon: GraduationCap,
    },
    {
      key: "dosen",
      label: "Dosen",
      description: "Beban kerja dan publikasi riset SINTA",
      icon: BookOpen,
    },
    {
      key: "staf",
      label: "Staf",
      description: "Layanan administrasi dan persuratan",
      icon: Building2,
    },
    {
      key: "alumni",
      label: "Alumni",
      description: "Tracer study dan ikatan alumni",
      icon: Briefcase,
    },
  ];

  // Primary Nav Items (with actual URLs for routing)
  const primaryNavItems = [
    { key: "study", label: "Program Studi", href: "/akademik" },
    { key: "admissions", label: "Penerimaan & Biaya", href: "/penerimaan" },
    { key: "faculty", label: "Tenaga Pengajar", href: "/dosen" },
    { key: "studentlife", label: "Kehidupan Mahasiswa", href: "/kehidupan-mahasiswa" },
  ];

  // Secondary Nav Items (Overflow / Mega dropdown)
  const moreNavItems = [
    {
      key: "centers",
      label: "Pusat Studi & Lab",
      href: "/pusat-studi",
      desc: "Laboratorium peradilan semu, KBH, dan riset",
      icon: Building2,
    },
    {
      key: "news",
      label: "Warta & Kajian",
      href: "/berita",
      desc: "Kabar fakultas, yurisprudensi, dan opini",
      icon: Newspaper,
    },
    {
      key: "agenda",
      label: "Agenda Akademik",
      href: "/agenda",
      desc: "Seminar nasional, kuliah pakar, dan workshop",
      icon: Calendar,
    },
    {
      key: "about",
      label: "Tentang",
      href: "/tentang",
      desc: "Amanat Dekan, visi misi, dan sejarah",
      icon: Info,
    },
    {
      key: "contact",
      label: "Kontak",
      href: "/kontak",
      desc: "Lokasi dekanat, jam kerja, dan layanan",
      icon: Phone,
    },
  ];

  const megaMenuData: Record<
    string,
    {
      featured: {
        image: string;
        title: string;
        desc: string;
        linkText: string;
        href: string;
        isAction?: boolean;
      };
      columns: {
        heading: string;
        links: { label: string; href: string; external?: boolean; isAction?: boolean }[];
      }[];
    }
  > = {
    study: {
      featured: {
        image: "/images/navbar-program-studi.jpg",
        title: "Bidang Peminatan Hukum",
        desc: "Temukan peminatan keahlian doktrin dan kemahiran litigasi ruang sidang.",
        linkText: "LIHAT PROGRAM STUDI",
        href: "/akademik",
      },
      columns: [
        {
          heading: "PROGRAM PENDIDIKAN",
          links: [
            { label: "Program Sarjana Hukum (S.H.)", href: "/akademik/program-sarjana-hukum" },
            { label: "Bidang Peminatan & Konsentrasi", href: "/akademik/peminatan" },
            { label: "Kurikulum & Distribusi Semester", href: "/akademik/kurikulum" },
            { label: "Pendidikan Khusus Advokat (PKPA)", href: "/akademik/pkpa" },
          ],
        },
        {
          heading: "AGENDA & ALUMNI",
          links: [
            { label: "Kalender Kegiatan Akademik", href: "/agenda" },
            { label: "Profil Lulusan & Ikatan Alumni", href: "/tentang/alumni" },
            { label: "Workshop Kemahiran Litigasi", href: "/akademik/workshop-litigasi" },
          ],
        },
        {
          heading: "LABORATORIUM & RISET",
          links: [
            { label: "Laboratorium Peradilan Semu", href: "/pusat-studi/laboratorium-peradilan-semu" },
            { label: "Pelita Law Review (Jurnal SINTA)", href: "https://journal.pelitabangsa.ac.id", external: true },
            { label: "Klinik Bantuan Hukum (KBH)", href: "/pusat-studi/klinik-bantuan-hukum" },
          ],
        },
      ],
    },
    admissions: {
      featured: {
        image: "/images/navbar-penerimaan.jpg",
        title: "Penerimaan & Bantuan Biaya",
        desc: "Investasi pendidikan hukum berintegritas tanpa pungutan liar.",
        linkText: "DAFTAR SEKARANG",
        href: "https://pelitabangsa.siakadcloud.com/spmbfront/jalur-seleksi?jenjang=S1&jalur=&unit=74201&status=",
      },
      columns: [
        {
          heading: "JALUR PENERIMAAN",
          links: [
            { label: "Reguler Pagi (Kelas Pagi)", href: "/penerimaan/reguler-pagi" },
            { label: "Reguler Malam", href: "/penerimaan/reguler-malam" },
            { label: "Reguler Weekend (Jumat, Sabtu, Minggu)", href: "/penerimaan/reguler-weekend" },
            { label: "Persyaratan & Jadwal Gelombang", href: "/penerimaan/jadwal" },
          ],
        },
        {
          heading: "BIAYA & BEASISWA",
          links: [
            { label: "Rincian Biaya & Angsuran Bulanan", href: "/penerimaan/biaya" },
            { label: "Skema Beasiswa Prestasi & KIP-K", href: "/penerimaan/beasiswa" },
            { label: "Pendaftaran Online (Portal SPMB)", href: "https://pelitabangsa.siakadcloud.com/spmbfront/jalur-seleksi?jenjang=S1&jalur=&unit=74201&status=", external: true },
          ],
        },
        {
          heading: "KONSULTASI & INFORMASI",
          links: [
            { label: "Layanan Konsultasi WhatsApp Dekanat", href: "https://wa.me/6281290008801", external: true },
            { label: "Buku Panduan Akademik PDF", href: "/penerimaan/brosur" },
            { label: "Pertanyaan Umum (FAQ PMB)", href: "/penerimaan/faq" },
          ],
        },
      ],
    },
    faculty: {
      featured: {
        image: "/images/feature-faculty.jpg",
        title: "Sivitas Fakultas Hukum",
        desc: "Direktori dosen pengajar dan staf administrasi Fakultas Hukum UPB.",
        linkText: "SEMUA SIVITAS HUKUM",
        href: "/dosen",
      },
      columns: [
        {
          heading: "DIREKTORI FAKULTAS HUKUM",
          links: [
            { label: "Struktural Hukum", href: "/dosen?kategori=struktural" },
            { label: "Dosen Fakultas Hukum", href: "/dosen?kategori=dosen" },
            { label: "Staf & Admin Fakultas", href: "/dosen?kategori=staf" },
            { label: "Sejarah Kepemimpinan", href: "/tentang/sejarah-kepemimpinan" },
          ],
        },
      ],
    },
    studentlife: {
      featured: {
        image: "/images/navbar-kehidupan-mahasiswa.jpg",
        title: "Kehidupan Mahasiswa",
        desc: "Kembangkan kepemimpinan, kemahiran debat hukum, dan advokasi sosial.",
        linkText: "JELAJAHI KEGIATAN",
        href: "/kehidupan-mahasiswa",
      },
      columns: [
        {
          heading: "ORGANISASI KEMAHASISWAAN",
          links: [
            { label: "Organisasi Mahasiswa I (Lorem Ipsum)", href: "/kehidupan-mahasiswa/organisasi-1" },
            { label: "Organisasi Mahasiswa II (Lorem Ipsum)", href: "/kehidupan-mahasiswa/organisasi-2" },
            { label: "Organisasi Mahasiswa III (Lorem Ipsum)", href: "/kehidupan-mahasiswa/organisasi-3" },
          ],
        },
        {
          heading: "PRESTASI & AKTIVITAS",
          links: [
            { label: "Kejuaraan Peradilan Semu Nasional", href: "/kehidupan-mahasiswa/prestasi" },
            { label: "Advokasi & Aksi Sosial Keadilan", href: "/kehidupan-mahasiswa/advokasi" },
            { label: "Klinik Hukum Lapangan Mahasiswa", href: "/pusat-studi/klinik-bantuan-hukum" },
          ],
        },
        {
          heading: "FASILITAS KAMPUS",
          links: [
            { label: "Ruang Sidang Semu Modern", href: "/pusat-studi/laboratorium-peradilan-semu" },
            { label: "Perpustakaan Hukum Terpadu", href: "/tentang/fasilitas/perpustakaan-hukum" },
            { label: "Auditorium & Ruang Diskusi", href: "/tentang/fasilitas/auditorium" },
          ],
        },
      ],
    },
  };

  const handleLinkClick = (href: string, isAction?: boolean) => {
    handleCloseMenuImmediate();
    if (isAction && onOpenAdmission) {
      onOpenAdmission();
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/berita?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  // Helper to determine if a route is active
  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Helper to determine if a sub-link (including ?kategori=...) is active
  const isSubLinkActive = (href: string) => {
    if (!href || href.startsWith("http")) return false;
    const [basePath, queryString] = href.split("?");
    if (queryString) {
      const targetParams = new URLSearchParams(queryString);
      const targetKategori = targetParams.get("kategori");
      if (targetKategori) {
        return pathname === basePath && searchParams.get("kategori") === targetKategori;
      }
    }
    return pathname === basePath || pathname.startsWith(basePath + "/");
  };

  return (
    <header
      ref={navRef}
      className="sticky top-3 sm:top-4 z-50 px-3 sm:px-4 w-full max-w-7xl xl:max-w-[1320px] 2xl:max-w-[1380px] mx-auto -mb-[76px] sm:-mb-[84px] transition-all duration-300 pointer-events-none"
      onMouseLeave={handleScheduleClose}
    >
      <div
        onMouseEnter={clearTimer}
        onMouseLeave={handleScheduleClose}
        className={`w-full pointer-events-auto transition-all duration-250 ease-out rounded-full border relative ${
          isScrolled
            ? "bg-white/95 backdrop-blur-[14px] shadow-[0_4px_24px_rgba(0,0,0,0.12)] border-[#E2D9C8] py-2 pl-4 sm:pl-6 pr-3 sm:pr-5 xl:pr-6"
            : "bg-white/90 backdrop-blur-[14px] shadow-[0_2px_16px_rgba(0,0,0,0.08)] border-white/70 py-2.5 pl-4 sm:pl-6 pr-3 sm:pr-5 xl:pr-6"
        }`}
      >
        <div className="flex items-center justify-between gap-2 lg:gap-3">
          {/* ===================== LEFT: BRAND IDENTITY ===================== */}
          <Link
            href="/"
            onClick={handleBrandClick}
            className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25] rounded-full shrink-0 cursor-pointer"
            aria-label="Kembali ke Beranda Fakultas Hukum UPB"
          >
            <div
              className={`relative shrink-0 flex items-center justify-center transition-all duration-250 ${
                isScrolled ? "w-9 h-9 sm:w-10 sm:h-10" : "w-10 h-10 sm:w-11 sm:h-11"
              }`}
            >
              <Image
                src="/images/logo-upb.png"
                alt="Logo Universitas Pelita Bangsa"
                width={48}
                height={48}
                priority
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex flex-col">
              <span
                className={`font-serif font-bold text-[#890C25] group-hover:text-[#6B081B] tracking-[-0.01em] transition-all duration-250 leading-tight ${
                  isScrolled
                    ? "text-base sm:text-lg xl:text-[20px]"
                    : "text-[17px] sm:text-[19px] xl:text-[22px]"
                }`}
              >
                Fakultas Hukum
              </span>
              <span className="font-sans font-medium uppercase text-[#544942] tracking-[0.16em] text-[8.5px] sm:text-[9px] xl:text-[10px] mt-0.5 leading-none">
                Universitas Pelita Bangsa
              </span>
            </div>
          </Link>

          {/* ===================== CENTER: MAIN MENU (REAL LINKS + MEGA DROPDOWN) ===================== */}
          <nav
            className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 shrink-0"
            aria-label="Navigasi utama situs"
          >
            {primaryNavItems.map((item) => {
              const isOpen = activeMenu === item.key;
              const isCurrent = isRouteActive(item.href);

              return (
                <div
                  key={item.key}
                  className="relative"
                  onMouseEnter={() => handleOpenMenu(item.key)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      clearTimer();
                      setActiveMenu(isOpen ? null : item.key);
                    }}
                    onFocus={() => handleOpenMenu(item.key)}
                    className={`font-sans font-medium text-[12px] xl:text-[13px] px-2.5 xl:px-3 py-1.5 rounded-full transition-all duration-200 whitespace-nowrap inline-flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25] cursor-pointer ${
                      isOpen
                        ? "bg-[#890C25]/10 text-[#890C25]"
                        : isCurrent
                        ? "bg-[#890C25] text-white font-semibold shadow-xs"
                        : "text-[#0D0D0D] hover:text-[#890C25] hover:bg-[#890C25]/[0.06]"
                    }`}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#890C25]" : isCurrent ? "text-white/80" : "text-[#544942]"
                      }`}
                    />
                  </button>

                  {/* Compact Popover khusus "Tenaga Pengajar" (Dosen & Staf di Hukum) */}
                  {item.key === "faculty" && (
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.97 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute top-full left-1/2 -translate-x-1/2 pt-2.5 w-80 z-50 pointer-events-auto"
                          onMouseEnter={clearTimer}
                          onMouseLeave={handleScheduleClose}
                        >
                          <div className="bg-white rounded-2xl shadow-[0_14px_38px_rgba(0,0,0,0.13),0_2px_8px_rgba(0,0,0,0.04)] border border-[#E2D9C8] p-2.5">
                            <div className="px-3 py-1.5 border-b border-[#F4ECE1] mb-1.5 flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#890C25]">
                                Direktori Fakultas Hukum
                              </span>
                              <Link
                                href="/dosen"
                                onClick={handleCloseMenuImmediate}
                                className="text-[10px] font-semibold text-[#544942] hover:text-[#890C25] transition-colors"
                              >
                                Lihat Semua &rarr;
                              </Link>
                            </div>

                            <div className="space-y-1">
                              {[
                                {
                                  href: "/dosen?kategori=struktural",
                                  label: "Struktural Hukum",
                                  desc: "Pimpinan Fakultas, Dekanat, dan Ketua Program Studi Ilmu Hukum.",
                                  icon: Landmark,
                                },
                                {
                                  href: "/dosen?kategori=dosen",
                                  label: "Dosen Fakultas Hukum",
                                  desc: "Dewan Guru Besar, dosen tetap, dan pengajar akademik Ilmu Hukum.",
                                  icon: GraduationCap,
                                },
                                {
                                  href: "/dosen?kategori=staf",
                                  label: "Staf & Admin Fakultas",
                                  desc: "Sekretariat dekanat, admin fakultas, dan tenaga kependidikan.",
                                  icon: Building2,
                                },
                                {
                                  href: "/tentang/sejarah-kepemimpinan",
                                  label: "Sejarah Kepemimpinan",
                                  desc: "Periode berjalan dan arsip estafet kepemimpinan fakultas.",
                                  icon: History,
                                },
                              ].map((subItem) => {
                                const SubIcon = subItem.icon;
                                const isSubActive = isSubLinkActive(subItem.href);
                                return (
                                  <Link
                                    key={subItem.href}
                                    href={subItem.href}
                                    onClick={handleCloseMenuImmediate}
                                    className={`w-full text-left p-3 rounded-lg border group transition-all flex items-start gap-3 cursor-pointer ${
                                      isSubActive
                                        ? "bg-[#890C25]/8 border-[#890C25]/20"
                                        : "hover:bg-[#FAF7F2] border-transparent hover:border-[#E2D9C8]"
                                    }`}
                                  >
                                    <div
                                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                        isSubActive
                                          ? "bg-[#890C25] text-white"
                                          : "bg-[#890C25]/10 text-[#890C25] group-hover:bg-[#890C25] group-hover:text-white"
                                      }`}
                                    >
                                      <SubIcon className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between gap-2">
                                        <span
                                          className={`text-[13px] inline-flex items-center gap-1.5 transition-colors ${
                                            isSubActive
                                              ? "text-[#890C25] font-semibold"
                                              : "font-bold text-[#0D0D0D] group-hover:text-[#890C25]"
                                          }`}
                                        >
                                          {isSubActive && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#890C25] shrink-0" />
                                          )}
                                          <span>{subItem.label}</span>
                                        </span>
                                        <ChevronRight
                                          className={`w-3.5 h-3.5 transition-all shrink-0 ${
                                            isSubActive
                                              ? "text-[#890C25] opacity-100"
                                              : "text-[#544942] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5"
                                          }`}
                                        />
                                      </div>
                                      <p className="text-[11px] text-[#544942] mt-0.5 leading-snug">
                                        {subItem.desc}
                                      </p>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              );
            })}

            {/* Menu Dropdown "Lainnya" (Pusat Studi, Berita, Tentang, Kontak) */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu("more")}
            >
              <button
                type="button"
                onClick={() => {
                  clearTimer();
                  setActiveMenu(activeMenu === "more" ? null : "more");
                }}
                onFocus={() => handleOpenMenu("more")}
                className={`font-sans font-medium text-[12px] xl:text-[13px] px-2.5 xl:px-3 py-1.5 rounded-full transition-all duration-200 whitespace-nowrap inline-flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25] cursor-pointer ${
                  activeMenu === "more"
                    ? "bg-[#890C25]/10 text-[#890C25]"
                    : "text-[#0D0D0D] hover:text-[#890C25] hover:bg-[#890C25]/[0.06]"
                }`}
                aria-expanded={activeMenu === "more"}
                aria-haspopup="true"
              >
                <span>Lainnya</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#544942] transition-transform duration-200 ${
                    activeMenu === "more" ? "rotate-180 text-[#890C25]" : ""
                  }`}
                />
              </button>

              {/* Floating "Lainnya" Menu Card */}
              <AnimatePresence>
                {activeMenu === "more" && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-full right-0 pt-2.5 w-64 z-50 pointer-events-auto"
                    onMouseEnter={clearTimer}
                    onMouseLeave={handleScheduleClose}
                  >
                    <div className="bg-white rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.04)] border border-[#E2D9C8] p-2">
                      <div className="space-y-1">
                        {moreNavItems.map((item) => {
                          const Icon = item.icon;
                          const isCurrent = isSubLinkActive(item.href);
                          return (
                            <Link
                              key={item.key}
                              href={item.href}
                              onClick={handleCloseMenuImmediate}
                              className={`w-full text-left p-2.5 rounded-lg group transition-all flex items-start gap-3 cursor-pointer ${
                                isCurrent ? "bg-[#890C25]/8" : "hover:bg-[#890C25]/[0.06]"
                              }`}
                            >
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                  isCurrent
                                    ? "bg-[#890C25] text-white"
                                    : "bg-[#890C25]/8 text-[#890C25] group-hover:bg-[#890C25] group-hover:text-white"
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                                      isCurrent ? "text-[#890C25]" : "text-[#0D0D0D] group-hover:text-[#890C25]"
                                    }`}
                                  >
                                    {isCurrent && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#890C25] shrink-0" />
                                    )}
                                    <span>{item.label}</span>
                                  </span>
                                  <ChevronRight
                                    className={`w-3.5 h-3.5 transition-all shrink-0 ${
                                      isCurrent
                                        ? "text-[#890C25] opacity-100"
                                        : "text-[#544942] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5"
                                    }`}
                                  />
                                </div>
                                <p className="text-[11px] text-[#544942] mt-0.5 leading-snug">
                                  {item.desc}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* ===================== RIGHT: AUDIENCE + SEARCH + CTA ===================== */}
          <div className="hidden lg:flex items-center space-x-1 xl:space-x-1.5 shrink-0">
            {/* 1. Dropdown "Informasi Untuk" */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu("audience")}
              onMouseLeave={handleScheduleClose}
            >
              <button
                type="button"
                onClick={() => {
                  clearTimer();
                  setActiveMenu(activeMenu === "audience" ? null : "audience");
                }}
                onFocus={() => handleOpenMenu("audience")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[12px] xl:text-[12.5px] font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25] cursor-pointer border ${
                  activeMenu === "audience"
                    ? "bg-[#890C25]/10 text-[#890C25] border-[#890C25]/20"
                    : "text-[#0D0D0D] hover:text-[#890C25] hover:bg-[#890C25]/[0.06] border-transparent"
                }`}
                aria-expanded={activeMenu === "audience"}
                aria-haspopup="true"
              >
                <User className="w-3.5 h-3.5 text-[#890C25]" />
                <span className="hidden xl:inline">Info Untuk</span>
                <span className="xl:hidden">Sivitas</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#544942] transition-transform duration-200 ${
                    activeMenu === "audience" ? "rotate-180 text-[#890C25]" : ""
                  }`}
                />
              </button>

              {/* Floating Audience Menu Card */}
              <AnimatePresence>
                {activeMenu === "audience" && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-full right-0 pt-2.5 w-72 z-50 pointer-events-auto"
                    onMouseEnter={clearTimer}
                    onMouseLeave={handleScheduleClose}
                  >
                    <div className="bg-white rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.04)] border border-[#E2D9C8] p-2">
                      <div className="px-3 py-2 border-b border-[#F4ECE1] mb-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#544942]">
                          Layanan Portal Sivitas
                        </p>
                      </div>
                      <div className="space-y-1">
                        {audienceList.map((aud) => {
                          const Icon = aud.icon;
                          return (
                            <button
                              key={aud.key}
                              type="button"
                              onClick={() => handleOpenAudience(aud.key)}
                              className="w-full text-left p-2.5 rounded-xl hover:bg-[#890C25]/[0.06] group transition-all flex items-start gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25]"
                            >
                              <div className="w-8 h-8 rounded-lg bg-[#890C25]/8 text-[#890C25] flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#890C25] group-hover:text-white transition-colors">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="text-[13px] font-semibold text-[#0D0D0D] group-hover:text-[#890C25] transition-colors">
                                    {aud.label}
                                  </span>
                                  <ChevronRight className="w-3.5 h-3.5 text-[#544942] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                                </div>
                                <p className="text-[11px] text-[#544942] leading-tight mt-0.5 truncate">
                                  {aud.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 2. Search Icon Button */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                setAdminMenuOpen(false);
                handleCloseMenuImmediate();
              }}
              className="w-8 h-8 xl:w-8.5 xl:h-8.5 rounded-full flex items-center justify-center text-[#0D0D0D] hover:text-[#890C25] hover:bg-[#890C25]/[0.06] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25] cursor-pointer"
              aria-label="Buka pencarian warta dan direktori"
              title="Pencarian"
            >
              <Search className="w-4 h-4 stroke-[2]" />
            </button>

            {/* 3. Logged-in Admin Profile Pill OR Solid Maroon Login CTA Button */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    handleCloseMenuImmediate();
                    setSearchOpen(false);
                    setAdminMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={adminMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`Menu akun ${fullName}`}
                  className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 bg-[#890C25] hover:bg-[#6B081B] text-white text-[12px] xl:text-[12.5px] font-semibold tracking-[0.02em] rounded-full transition-all duration-200 shadow-xs hover:shadow-md active:scale-[0.98] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25] cursor-pointer shrink-0"
                >
                  <span className="relative w-5 h-5 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    <User className="w-3 h-3 text-white" />
                    <span
                      className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#890C25]"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="max-w-[84px] truncate">{firstName}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-white/85 transition-transform duration-200 ${
                      adminMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {adminMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      role="menu"
                      className="absolute top-full right-0 pt-2.5 w-64 z-50 pointer-events-auto"
                    >
                      <div className="bg-white rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.04)] border border-[#E2D9C8] p-2">
                        {/* 1. User Info Header */}
                        <div className="px-3 py-2.5 border-b border-[#F4ECE1] mb-1">
                          <p className="font-serif font-bold text-[13px] text-[#0D0D0D] truncate">
                            {fullName}
                          </p>
                          <p className="text-[11px] text-[#544942] truncate mt-0.5">
                            {userSubtitle}
                          </p>
                          <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full bg-[#890C25]/10 text-[#890C25] text-[10px] font-bold tracking-wider uppercase">
                            <ShieldCheck className="w-3 h-3" />
                            {userRoleLabel}
                          </span>
                        </div>

                        {/* 2. Dashboard Admin Link */}
                        <Link
                          href="/admin"
                          role="menuitem"
                          onClick={() => setAdminMenuOpen(false)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#0D0D0D] hover:bg-[#890C25]/[0.06] hover:text-[#890C25] transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <LayoutDashboard className="w-3.5 h-3.5 text-[#890C25]" />
                            <span>Dashboard Admin</span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#544942]" />
                        </Link>

                        {/* 3. Keluar Sesi Action */}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="w-full flex items-center gap-2 px-3 py-2 mt-0.5 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer text-left disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>{isLoggingOut ? "Keluar Sesi..." : "Keluar Sesi"}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={handleCloseMenuImmediate}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 xl:px-4 py-1.5 bg-[#890C25] hover:bg-[#6B081B] text-white text-[12px] xl:text-[12.5px] font-semibold tracking-[0.02em] rounded-full transition-all duration-200 shadow-xs hover:shadow-md active:scale-[0.98] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25] cursor-pointer shrink-0"
                aria-label="Buka portal login terpadu sivitas akademika"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            )}
          </div>

          {/* ===================== MOBILE ACTION BUTTONS (< 1024px) ===================== */}
          <div className="flex items-center lg:hidden gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                handleCloseMenuImmediate();
              }}
              className="p-2 rounded-full text-[#0D0D0D] hover:text-[#890C25] hover:bg-[#890C25]/[0.06] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25]"
              aria-label="Pencarian"
            >
              <Search className="w-5 h-5 stroke-[2]" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                handleCloseMenuImmediate();
              }}
              className="p-2 rounded-full text-[#890C25] hover:bg-[#890C25]/[0.06] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#890C25]"
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* ===================== DESKTOP MEGA-MENU PANEL ===================== */}
        <AnimatePresence>
          {activeMenu && ["study", "admissions", "studentlife"].includes(activeMenu) && megaMenuData[activeMenu] && (
            <motion.div
              key={activeMenu}
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-full left-0 right-0 pt-2.5 z-50 pointer-events-auto"
              onMouseEnter={clearTimer}
              onMouseLeave={handleScheduleClose}
            >
              <div className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.04)] border border-[#E2D9C8] overflow-hidden">
                <div className="flex items-stretch gap-6 lg:gap-8">
                  {/* Column 1: Featured Card (UPB Editorial Style) */}
                  <div className="w-72 shrink-0 bg-[#FAF7F2] border-r border-[#E2D9C8] p-4 sm:p-5 flex flex-col justify-between group">
                    <div>
                      <div className="relative h-32 sm:h-36 w-full rounded-xl overflow-hidden mb-3.5 shadow-xs">
                        <Image
                          src={megaMenuData[activeMenu].featured.image}
                          alt={megaMenuData[activeMenu].featured.title}
                          fill
                          sizes="288px"
                          loading="eager"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#890C25] mb-1 block">
                        Sorotan Direktori
                      </span>
                      <h4 className="font-serif text-base sm:text-[17px] font-bold text-[#0D0D0D] mb-1.5 leading-snug group-hover:text-[#890C25] transition-colors">
                        {megaMenuData[activeMenu].featured.title}
                      </h4>
                      <p className="text-xs text-[#544942] leading-relaxed">
                        {megaMenuData[activeMenu].featured.desc}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E2D9C8] mt-3">
                      {megaMenuData[activeMenu].featured.href.startsWith("http") ? (
                        <a
                          href={megaMenuData[activeMenu].featured.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleCloseMenuImmediate}
                          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#890C25] hover:text-[#6B081B] transition-colors"
                        >
                          <span>{megaMenuData[activeMenu].featured.linkText}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </a>
                      ) : (
                        <Link
                          href={megaMenuData[activeMenu].featured.href}
                          onClick={() =>
                            handleLinkClick(
                              megaMenuData[activeMenu].featured.href,
                              megaMenuData[activeMenu].featured.isAction
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#890C25] hover:text-[#6B081B] transition-colors"
                        >
                          <span>{megaMenuData[activeMenu].featured.linkText}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Columns 2, 3, 4: Content Links */}
                  <div className="flex-1 grid grid-cols-3 gap-6 py-6 sm:py-7 pr-6">
                    {megaMenuData[activeMenu].columns.map((col, idx) => (
                      <div key={idx} className="flex flex-col space-y-2">
                        <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#544942] mb-1">
                          {col.heading}
                        </h5>
                        <ul className="space-y-1.5">
                          {col.links.map((link, lIdx) => {
                            const isSubActive = !link.external && isSubLinkActive(link.href);
                            return (
                              <li key={lIdx}>
                                {link.external ? (
                                  <a
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => handleLinkClick(link.href, link.isAction)}
                                    className="text-xs font-medium text-[#0D0D0D] hover:text-[#890C25] px-2 py-1 -mx-2 rounded-lg hover:bg-[#FAF7F2] transition-all inline-flex items-center gap-1 leading-snug group"
                                  >
                                    <span>{link.label}</span>
                                    <ExternalLink className="w-3 h-3 text-[#544942] group-hover:text-[#890C25] transition-colors" />
                                  </a>
                                ) : (
                                  <Link
                                    href={link.href}
                                    onClick={() => handleLinkClick(link.href, link.isAction)}
                                    className={`text-xs px-2.5 py-1.5 -mx-2 rounded-lg transition-all inline-flex items-center gap-1.5 leading-snug group ${
                                      isSubActive
                                        ? "bg-[#890C25]/8 text-[#890C25] font-semibold"
                                        : "font-medium text-[#0D0D0D] hover:text-[#890C25] hover:bg-[#FAF7F2]"
                                    }`}
                                  >
                                    {isSubActive && (
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#890C25] shrink-0" />
                                    )}
                                    <span>{link.label}</span>
                                    <ChevronRight
                                      className={`w-3 h-3 shrink-0 transition-all ${
                                        isSubActive
                                          ? "text-[#890C25] opacity-100"
                                          : "text-[#544942] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5"
                                      }`}
                                    />
                                  </Link>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===================== SEARCH OVERLAY MODAL ===================== */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-full left-0 right-0 pt-2.5 z-50 pointer-events-auto"
            >
              <div className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.14),0_2px_8px_rgba(0,0,0,0.04)] border border-[#E2D9C8] p-4 sm:p-6">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <div className="flex items-center gap-3 border-b-2 border-[#890C25] pb-2">
                    <Search className="w-5 h-5 text-[#890C25] shrink-0" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari warta hukum, kegiatan, kurikulum, atau tenaga pengajar..."
                      className="w-full text-sm sm:text-base font-medium text-[#0D0D0D] placeholder-[#8A6E67] focus:outline-none bg-transparent"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="p-1 rounded-md text-[#544942] hover:text-[#0D0D0D] hover:bg-[#FAF7F2]"
                      aria-label="Tutup pencarian"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#544942]">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">
                      Pencarian Populer:
                    </span>
                    <Link
                      href="/akademik/kurikulum"
                      onClick={() => setSearchOpen(false)}
                      className="px-2.5 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#890C25]/10 hover:text-[#890C25] transition-colors"
                    >
                      Kurikulum S.H.
                    </Link>
                    <Link
                      href="/penerimaan/biaya"
                      onClick={() => setSearchOpen(false)}
                      className="px-2.5 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#890C25]/10 hover:text-[#890C25] transition-colors"
                    >
                      Biaya Kuliah
                    </Link>
                    <Link
                      href="/pusat-studi/laboratorium-peradilan-semu"
                      onClick={() => setSearchOpen(false)}
                      className="px-2.5 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#890C25]/10 hover:text-[#890C25] transition-colors"
                    >
                      Peradilan Semu
                    </Link>
                    <Link
                      href="/dosen"
                      onClick={() => setSearchOpen(false)}
                      className="px-2.5 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#890C25]/10 hover:text-[#890C25] transition-colors"
                    >
                      Guru Besar
                    </Link>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===================== MOBILE DRAWER (< 1024px) ===================== */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden absolute top-full left-0 right-0 pt-2.5 z-50 pointer-events-auto"
            >
            <div className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.16)] border border-[#E2D9C8] p-4 max-h-[80vh] overflow-y-auto">
              <div className="space-y-1 pb-4 border-b border-[#F4ECE1]">
                {primaryNavItems.map((item) => {
                  const isCurrent = isRouteActive(item.href);
                  const isExpanded = expandedMobileAccordion === item.key;
                  const menuDetails = megaMenuData[item.key];

                  return (
                    <div key={item.key} className="rounded-xl overflow-hidden border border-transparent">
                      <div className="flex items-center justify-between">
                        {menuDetails ? (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMobileAccordion(isExpanded ? null : item.key)
                            }
                            className={`w-full flex items-center justify-between py-2.5 px-3 text-sm font-semibold rounded-lg transition-colors text-left cursor-pointer ${
                              isCurrent
                                ? "text-[#890C25] bg-[#890C25]/10"
                                : "text-[#0D0D0D] hover:bg-[#FAF7F2]"
                            }`}
                          >
                            <span>{item.label}</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isExpanded ? "rotate-180 text-[#890C25]" : "text-[#544942]"
                              }`}
                            />
                          </button>
                        ) : (
                          <Link
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex-1 py-2.5 px-3 text-sm font-semibold rounded-lg transition-colors ${
                              isCurrent
                                ? "text-[#890C25] bg-[#890C25]/10"
                                : "text-[#0D0D0D] hover:bg-[#FAF7F2]"
                            }`}
                          >
                            {item.label}
                          </Link>
                        )}
                      </div>

                      {/* Mobile Accordion Children */}
                      <AnimatePresence>
                        {isExpanded && menuDetails && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pl-4 pr-2 py-2 bg-[#FAF7F2] rounded-lg mt-1 space-y-2 text-xs">
                              <Link
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1 text-[#890C25] font-semibold block border-b border-[#E2D9C8] pb-1.5 mb-1.5"
                              >
                                {menuDetails.featured.linkText} &rarr;
                              </Link>
                              {menuDetails.columns.flatMap((col) => col.links).map((link, lIdx) => (
                                <div key={lIdx}>
                                  {link.external ? (
                                    <a
                                      href={link.href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => setMobileMenuOpen(false)}
                                      className="py-1 text-[#544942] hover:text-[#890C25] inline-flex items-center gap-1.5"
                                    >
                                      <span>{link.label}</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  ) : (
                                    <Link
                                      href={link.href}
                                      onClick={() => {
                                        setMobileMenuOpen(false);
                                        if (link.isAction && onOpenAdmission) onOpenAdmission();
                                      }}
                                      className="py-1 text-[#544942] hover:text-[#890C25] block"
                                    >
                                      {link.label}
                                    </Link>
                                  )}
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                {/* Secondary Items in Mobile */}
                {moreNavItems.map((item) => {
                  const isCurrent = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block py-2.5 px-3 text-sm font-semibold rounded-lg transition-colors ${
                        isCurrent
                          ? "text-[#890C25] bg-[#890C25]/10"
                          : "text-[#0D0D0D] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              {/* Portal Sivitas on Mobile */}
              <div className="pt-4 pb-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#544942] px-3 mb-2">
                  Portal Sivitas Kampus
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {audienceList.map((aud) => (
                    <button
                      key={aud.key}
                      type="button"
                      onClick={() => handleOpenAudience(aud.key)}
                      className="text-left p-2.5 rounded-lg border border-[#E2D9C8] hover:bg-[#890C25]/[0.06] text-xs font-semibold text-[#0D0D0D] hover:text-[#890C25] transition-colors"
                    >
                      {aud.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile CTA / Authenticated Admin Session */}
              <div className="pt-3">
                {isAuthenticated ? (
                  <div className="rounded-xl border border-[#E2D9C8] bg-[#FAF7F2] p-3 space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="relative w-9 h-9 rounded-full bg-[#890C25] text-white flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                        <span
                          className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#FAF7F2]"
                          aria-hidden="true"
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-serif font-bold text-xs text-[#0D0D0D] truncate">
                          {fullName}
                        </p>
                        <p className="text-[11px] text-[#544942] truncate">
                          {userSubtitle}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#890C25]/10 text-[#890C25] text-[10px] font-bold tracking-wider uppercase shrink-0">
                        {userRoleLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full py-2.5 px-3 bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors text-center flex items-center justify-center gap-2"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5" />
                        <span>Dashboard Admin</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="w-full py-2.5 px-3 border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors text-center flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{isLoggingOut ? "Keluar..." : "Keluar Sesi"}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors text-center flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login Portal Sivitas</span>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>

      <AudiencePortalModal
        isOpen={audienceModalOpen}
        onClose={() => setAudienceModalOpen(false)}
        initialTab={audienceTab}
      />

      <LoginPortalModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />
    </header>
  );
}
