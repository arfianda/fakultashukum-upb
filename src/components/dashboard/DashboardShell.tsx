"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions/auth";
import type { RoleType } from "@/lib/validations/auth";
import {
  Scale,
  LayoutDashboard,
  KeyRound,
  FileSignature,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";

interface DashboardShellProps {
  user: {
    id: number;
    name: string;
    email: string;
    role: RoleType;
    roleLabel: string;
    mustChangePassword: boolean;
  };
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      label: "Dashboard Utama",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Layanan E-Sign",
      href: "/admin/esign",
      icon: FileSignature,
    },
    {
      label: "Ganti Kata Sandi",
      href: "/dashboard/ganti-password",
      icon: KeyRound,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#0D0D0D] font-sans flex">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E2D9C8] flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="px-5 py-4 border-b border-[#E2D9C8] flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-[#710912] text-[#EFE5D2] flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-serif font-bold text-sm text-[#0D0D0D] leading-tight">
                    Dashboard
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EFE5D2] text-[#710912]">
                    FH UPB
                  </span>
                </div>
                <span className="text-[11px] text-[#5C5854] block">
                  {user.roleLabel}
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-2 rounded-md text-[#544942] hover:bg-[#FAF7F2] hover:text-[#0D0D0D]"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-0.5" aria-label="Menu Akun">
            <div className="px-3 pt-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#73655D]">
              Navigasi
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[#710912] text-white"
                      : "text-[#544942] hover:bg-[#FAF7F2] hover:text-[#0D0D0D]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-[#EFE5D2]" : "text-[#73655D]"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-[#E2D9C8] space-y-1">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium text-[#544942] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors"
          >
            <span>Website Publik FH</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar Sesi</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E2D9C8] px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md border border-[#E2D9C8] text-[#0D0D0D]"
              aria-label="Buka navigasi"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <span className="text-[11px] font-medium text-[#5C5854] block">
                Sesi Terautentikasi
              </span>
              <span className="font-serif font-bold text-sm text-[#0D0D0D]">
                {user.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-[#FAF7F2] border border-[#E2D9C8] text-[#710912] text-[11px] font-semibold">
              {user.roleLabel}
            </span>

            <form action={logoutAction} className="hidden sm:block">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2D9C8] hover:border-rose-300 hover:bg-rose-50 text-xs font-semibold text-[#0D0D0D] hover:text-rose-800 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
