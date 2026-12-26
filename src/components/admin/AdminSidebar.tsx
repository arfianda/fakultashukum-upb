"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutAction } from "@/lib/actions/auth";
import {
  LayoutDashboard,
  FileText,
  CalendarDays,
  Users,
  UserCog,
  Scale,
  History,
  KeyRound,
  LogOut,
  ExternalLink,
  Landmark,
  BookOpen,
  Building2,
  FileSignature,
  X,
} from "lucide-react";

export type AdminViewType =
  | "overview"
  | "articles"
  | "agenda"
  | "esign"
  | "faculty"
  | "facilities"
  | "studyCenters"
  | "leadership"
  | "profile"
  | "klbh"
  | "security";

interface AdminSidebarProps {
  activeView?: AdminViewType;
  setActiveView?: (view: AdminViewType) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  postCount?: number;
  eventCount?: number;
  facultyCount?: number;
  facilityCount?: number;
  studyCenterCount?: number;
  leadershipCount?: number;
  klbhCount?: number;
  esignCount?: number;
  userRole?: string;
}

export function AdminSidebar({
  activeView = "overview",
  setActiveView,
  mobileOpen,
  setMobileOpen,
  postCount = 0,
  eventCount = 0,
  facultyCount = 0,
  facilityCount = 0,
  studyCenterCount = 0,
  leadershipCount = 0,
  klbhCount = 0,
  esignCount = 0,
  userRole = "SUPER_ADMIN",
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isRootAdmin = pathname === "/admin";

  // Admin group manages and approves institutional content; SuperAdmin gets everything.
  const adminRoles = ["SUPER_ADMIN", "ADMIN", "DEKAN", "WADEK"];
  const allRoles = ["SUPER_ADMIN", "ADMIN", "DEKAN", "WADEK", "DOSEN", "MAHASISWA"];
  const isStandardUser = userRole === "DOSEN" || userRole === "MAHASISWA";

  const roleBrandSubtitle: Record<string, string> = {
    SUPER_ADMIN: "SuperAdmin (Semua Akses)",
    ADMIN: "Pengelola & Verifikator",
    DEKAN: "Pimpinan (Dekan / Kaprodi)",
    WADEK: "Pimpinan (Dekan / Kaprodi)",
    DOSEN: "Pengguna - Dosen",
    MAHASISWA: "Pengguna - Mahasiswa",
  };

  const allNavItems = [
    {
      id: "overview" as AdminViewType,
      label: "Dashboard",
      icon: LayoutDashboard,
      badge: null,
      roles: allRoles,
    },
    {
      id: "agenda" as AdminViewType,
      label: isStandardUser ? "Jadwal Lab Peradilan Semu" : "Jadwal Lab & Agenda",
      icon: CalendarDays,
      badge: eventCount > 0 ? eventCount : null,
      roles: allRoles,
    },
    {
      id: "esign" as AdminViewType,
      href: "/admin/esign",
      label: "Layanan E-Sign",
      icon: FileSignature,
      badge: esignCount > 0 ? esignCount : null,
      roles: allRoles,
    },
    {
      id: "articles" as AdminViewType,
      label: "Artikel & Berita",
      icon: FileText,
      badge: postCount > 0 ? postCount : null,
      roles: adminRoles,
    },
    {
      id: "faculty" as AdminViewType,
      label: "Dewan Dosen",
      icon: Users,
      badge: facultyCount > 0 ? facultyCount : null,
      roles: adminRoles,
    },
    {
      id: "facilities" as AdminViewType,
      label: "Fasilitas Kampus",
      icon: Building2,
      badge: facilityCount > 0 ? facilityCount : null,
      roles: adminRoles,
    },
    {
      id: "studyCenters" as AdminViewType,
      label: "Pusat Studi & Klinik",
      icon: BookOpen,
      badge: studyCenterCount > 0 ? studyCenterCount : null,
      roles: adminRoles,
    },
    {
      id: "leadership" as AdminViewType,
      label: "Struktural & Sejarah",
      icon: Landmark,
      badge: leadershipCount > 0 ? leadershipCount : null,
      roles: adminRoles,
    },
    {
      id: "profile" as AdminViewType,
      label: "Profil & Sejarah",
      icon: BookOpen,
      badge: null,
      roles: adminRoles,
    },
    {
      id: "klbh" as AdminViewType,
      label: "Konsultasi KLBH",
      icon: Scale,
      badge: klbhCount > 0 ? klbhCount : null,
      roles: adminRoles,
    },
  ];

  const navItems = allNavItems.filter((item) => item.roles.includes(userRole));

  const routeLinks = [
    {
      href: "/admin/users",
      label: "Manajemen Pengguna",
      icon: UserCog,
      roles: ["SUPER_ADMIN", "ADMIN"],
    },
    {
      href: "/admin/audit",
      label: "Log Audit Sistem",
      icon: History,
      roles: ["SUPER_ADMIN"],
    },
  ].filter((item) => item.roles.includes(userRole));

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-[#E2D9C8] flex flex-col justify-between transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1 overflow-y-auto">
          <div className="px-5 py-4 border-b border-[#E2D9C8] flex items-center justify-between gap-2 shrink-0">
            <Link
              href="/admin"
              className="flex items-center gap-3 min-w-0"
              onClick={() => setMobileOpen(false)}
            >
              <div className="w-9 h-9 rounded-md bg-[#710912] flex items-center justify-center text-[#EFE5D2] shrink-0">
                <Scale className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif font-bold text-sm tracking-tight text-[#0D0D0D]">
                    Dashboard
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EFE5D2] text-[#710912] shrink-0">
                    FH UPB
                  </span>
                </div>
                <p className="text-[11px] text-[#5C5854] truncate">
                  {roleBrandSubtitle[userRole] || "Pengguna"}
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu navigasi"
              className="lg:hidden p-2 rounded-md text-[#544942] hover:bg-[#FAF7F2] hover:text-[#0D0D0D] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-0.5 flex-1" aria-label="Menu Dashboard">
            <div className="px-3 pt-2 pb-1.5 text-[10px] font-bold tracking-wider text-[#73655D] uppercase">
              {isStandardUser ? "Menu Pengguna" : "Menu Utama"}
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const itemHref = "href" in item ? item.href : undefined;
              const isActive = itemHref
                ? pathname.startsWith(itemHref)
                : isRootAdmin && activeView === item.id;

              const baseClasses = `w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                isActive
                  ? "bg-[#710912] text-white"
                  : "text-[#544942] hover:bg-[#FAF7F2] hover:text-[#0D0D0D]"
              }`;

              const inner = (
                <>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-[#EFE5D2]" : "text-[#73655D]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge !== null && (
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-[#F5EDE0] text-[#544942]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              );

              if (itemHref) {
                return (
                  <Link
                    key={item.id}
                    href={itemHref}
                    onClick={() => setMobileOpen(false)}
                    className={baseClasses}
                  >
                    {inner}
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isRootAdmin && setActiveView) {
                      setActiveView(item.id);
                    } else {
                      router.push("/admin");
                    }
                    setMobileOpen(false);
                  }}
                  className={`${baseClasses} cursor-pointer text-left`}
                >
                  {inner}
                </button>
              );
            })}

            {routeLinks.length > 0 && (
              <>
                <div className="px-3 pt-4 pb-1.5 text-[10px] font-bold tracking-wider text-[#73655D] uppercase">
                  Keamanan &amp; Akun
                </div>
                {routeLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname.startsWith(link.href);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-[#710912] text-white"
                          : "text-[#544942] hover:bg-[#FAF7F2] hover:text-[#0D0D0D]"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-[#EFE5D2]" : "text-[#73655D]"
                        }`}
                      />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </>
            )}
          </nav>
        </div>

        <div className="p-3 border-t border-[#E2D9C8] space-y-0.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium text-[#544942] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <ExternalLink className="w-4 h-4 text-[#73655D]" />
              <span>Lihat Web Utama</span>
            </div>
          </Link>

          <Link
            href="/dashboard/ganti-password"
            onClick={() => setMobileOpen(false)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
              pathname === "/dashboard/ganti-password"
                ? "bg-[#710912] text-white"
                : "text-[#544942] hover:bg-[#FAF7F2] hover:text-[#710912]"
            }`}
          >
            <KeyRound
              className={`w-4 h-4 ${
                pathname === "/dashboard/ganti-password"
                  ? "text-[#EFE5D2]"
                  : "text-[#73655D]"
              }`}
            />
            <span>Ganti Kata Sandi</span>
          </Link>

          <form action={logoutAction} className="pt-1">
            <button
              type="submit"
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer text-left"
            >
              <LogOut className="w-4 h-4 text-rose-600" />
              <span>Keluar Sesi</span>
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
