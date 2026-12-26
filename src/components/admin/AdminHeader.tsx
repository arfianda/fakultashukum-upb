"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { logoutAction } from "@/lib/actions/auth";
import {
  Search,
  Bell,
  MessageSquare,
  ChevronDown,
  Menu,
  CheckCheck,
  ExternalLink,
  Shield,
  LogOut,
  User,
  FileText,
  Calendar,
  Scale,
  ChevronRight,
  FileSignature,
} from "lucide-react";
import type { ActionQueueItem } from "@/lib/admin-dashboard";

interface AdminHeaderProps {
  onOpenSearch?: () => void;
  onOpenMobileMenu: () => void;
  onNavigateToView?: (view: "overview" | "articles" | "agenda" | "faculty" | "klbh") => void;
  actionQueue?: {
    items: ActionQueueItem[];
    totalCount: number;
  };
  currentUser?: {
    name: string;
    email: string;
    role: string;
    roleLabel?: string;
  };
}

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  unread: boolean;
  desc: string;
  category: "jurnal" | "jadwal" | "klbh" | "esign";
  href?: string;
  targetView?: "articles" | "agenda" | "klbh" | "overview";
}

export function AdminHeader({
  onOpenSearch,
  onOpenMobileMenu,
  onNavigateToView,
  actionQueue,
  currentUser,
}: AdminHeaderProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifFilter, setNotifFilter] = useState<"all" | "unread">("all");
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const userRole =
    currentUser?.role || (session?.user as { role?: string })?.role || "MAHASISWA";
  const roleShortNameMap: Record<string, string> = {
    SUPER_ADMIN: "Superadmin",
    ADMIN: "Admin Fakultas",
    KEPALA_LAB: "Kepala Lab",
    DEKAN: "Pimpinan Dekanat",
    WADEK: "Wakil Dekan",
    DOSEN: "Dosen FH UPB",
    STAFF: "Staf Fakultas",
    MAHASISWA: "Mahasiswa FH UPB",
  };
  const userName =
    currentUser?.name || session?.user?.name || roleShortNameMap[userRole] || "Pengguna";
  const rawEmailPrefix = (currentUser?.email || session?.user?.email || "").split("@")[0];
  const userHandle = rawEmailPrefix
    ? `@${rawEmailPrefix.toLowerCase()}`
    : `@${userRole.toLowerCase()}`;
  const roleSubtitleMap: Record<string, string> = {
    SUPER_ADMIN: "Hak Akses Penuh Sistem",
    ADMIN: "Administrator Portal & CMS",
    KEPALA_LAB: "Kepala Laboratorium Hukum",
    DEKAN: "Dekan Fakultas Hukum",
    WADEK: "Wakil Dekan FH UPB",
    DOSEN: "Tenaga Pendidik FH UPB",
    STAFF: "Tenaga Kependidikan",
    MAHASISWA: "Sivitas Akademika",
  };
  const roleSubtitle =
    (userRole && roleSubtitleMap[userRole]) || "Hak Akses Sistem";

  const [readIds, setReadIds] = useState<string[]>([]);
  const [liveQueue, setLiveQueue] = useState<
    { items: ActionQueueItem[]; totalCount: number } | undefined
  >(undefined);
  const prevQueueCountRef = useRef(actionQueue?.totalCount ?? 0);

  // Lightweight 15s background polling for real-time bell notifications
  useEffect(() => {
    if (!actionQueue) return;
    prevQueueCountRef.current = actionQueue.totalCount;
    const interval = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/admin/dashboard-summary", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = await res.json();
        const nextQueue = json?.data?.actionQueue as
          | { items: ActionQueueItem[]; totalCount: number }
          | undefined;
        if (!nextQueue) return;

        if (nextQueue.totalCount > prevQueueCountRef.current) {
          const newest = nextQueue.items[0];
          if (newest) {
            toast.info(newest.urgency || "Notifikasi Baru", {
              description: `${newest.title}: ${newest.subtitle}`,
            });
          }
        }
        prevQueueCountRef.current = nextQueue.totalCount;
        setLiveQueue(nextQueue);
      } catch {
        // silent ignore on transient network hiccup
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [actionQueue]);

  const activeQueue = liveQueue ?? actionQueue;

  const notifications: NotificationItem[] = (activeQueue?.items ?? []).map(
    (item) => ({
      id: item.id,
      title: item.title,
      time: item.urgency,
      unread: !readIds.includes(item.id),
      desc: item.subtitle,
      category:
        item.kind === "esign"
          ? "esign"
          : item.kind === "klbh"
          ? "klbh"
          : item.kind === "draft_post"
          ? "jurnal"
          : "jadwal",
      href: item.href,
      targetView: item.targetTab,
    })
  );

  const unreadCount =
    activeQueue !== undefined
      ? Math.max(
          0,
          activeQueue.totalCount -
            notifications.filter((n) => !n.unread).length
        )
      : 0;
  const filteredNotifications =
    notifFilter === "unread"
      ? notifications.filter((n) => n.unread)
      : notifications;

  // Close popovers on click outside or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleMarkAllAsRead = () => {
    setReadIds(notifications.map((n) => n.id));
  };

  const handleNotificationClick = (item: NotificationItem) => {
    setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    setShowNotifications(false);
    if (item.href) {
      router.push(item.href);
      return;
    }
    if (item.targetView && onNavigateToView) {
      onNavigateToView(item.targetView);
    }
  };

  const getCategoryIcon = (category: NotificationItem["category"]) => {
    switch (category) {
      case "esign":
        return <FileSignature className="w-4 h-4 text-[#710912]" />;
      case "jurnal":
        return <FileText className="w-4 h-4 text-[#710912]" />;
      case "jadwal":
        return <Calendar className="w-4 h-4 text-amber-700" />;
      case "klbh":
        return <Scale className="w-4 h-4 text-rose-700" />;
    }
  };

  const isAdminGroup = ["SUPER_ADMIN", "ADMIN", "DEKAN", "WADEK"].includes(userRole);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E2D9C8] px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 max-w-xl min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="lg:hidden p-2 rounded-md border border-[#E2D9C8] text-[#544942] hover:bg-[#FAF7F2] hover:text-[#0D0D0D] transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3.5 py-2 bg-[#FAF7F2] hover:bg-white border border-[#E2D9C8] hover:border-[#710912]/40 rounded-md text-left transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-2.5 text-xs text-[#5C5854] group-hover:text-[#0D0D0D] min-w-0">
              <Search className="w-4 h-4 text-[#73655D] group-hover:text-[#710912] shrink-0" />
              <span className="hidden sm:inline truncate">
                Cari artikel, jadwal, atau dosen...
              </span>
              <span className="sm:hidden">Cari data...</span>
            </div>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium text-[#5C5854] bg-white rounded border border-[#E2D9C8] shrink-0">
              Ctrl K
            </kbd>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {isAdminGroup && onNavigateToView && (
          <button
            type="button"
            onClick={() => onNavigateToView("klbh")}
            aria-label="Buka Konsultasi KLBH"
            title="Konsultasi KLBH"
            className="relative w-9 h-9 rounded-md bg-[#FAF7F2] hover:bg-[#710912] border border-[#E2D9C8] hover:border-[#710912] flex items-center justify-center text-[#544942] hover:text-white transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        )}

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            aria-expanded={showNotifications}
            aria-label="Pemberitahuan sistem"
            title="Pemberitahuan Sistem"
            className={`relative w-9 h-9 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
              showNotifications
                ? "bg-[#710912] border-[#710912] text-white"
                : "bg-[#FAF7F2] hover:bg-white border-[#E2D9C8] hover:border-[#710912]/50 text-[#544942] hover:text-[#710912]"
            }`}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-[#710912] text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-[380px] bg-white rounded-lg border border-[#E2D9C8] shadow-[0_12px_28px_rgba(26,26,26,0.1)] overflow-hidden z-50">
              <div className="p-4 bg-[#FAF7F2] border-b border-[#E2D9C8]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-base text-[#0D0D0D]">
                      Notifikasi
                    </span>
                    {unreadCount > 0 ? (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-[#710912] text-white rounded">
                        {unreadCount} baru
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                        Semua terbaca
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={unreadCount === 0}
                    onClick={handleMarkAllAsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#710912] hover:text-[#48060B] disabled:text-[#9C8F85] disabled:cursor-default px-2 py-1 rounded hover:bg-[#EFE5D2]/50 disabled:hover:bg-transparent transition-colors cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Tandai dibaca</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 mt-3">
                  <button
                    type="button"
                    onClick={() => setNotifFilter("all")}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      notifFilter === "all"
                        ? "bg-[#0D0D0D] text-white"
                        : "bg-white text-[#544942] border border-[#E2D9C8] hover:border-[#710912]/40 hover:text-[#0D0D0D]"
                    }`}
                  >
                    Semua ({notifications.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifFilter("unread")}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      notifFilter === "unread"
                        ? "bg-[#710912] text-white"
                        : "bg-white text-[#544942] border border-[#E2D9C8] hover:border-[#710912]/40 hover:text-[#0D0D0D]"
                    }`}
                  >
                    Belum Dibaca ({unreadCount})
                  </button>
                </div>
              </div>

              <div className="p-2 space-y-1 max-h-80 overflow-y-auto">
                {filteredNotifications.length === 0 ? (
                  <div className="py-8 px-4 text-center space-y-1.5">
                    <div className="w-9 h-9 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center mx-auto text-[#710912]">
                      <CheckCheck className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-semibold text-[#0D0D0D]">
                      Tidak ada notifikasi belum dibaca
                    </p>
                    <p className="text-[11px] text-[#5C5854]">
                      Seluruh pemberitahuan operasional telah ditinjau.
                    </p>
                  </div>
                ) : (
                  filteredNotifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      className={`w-full text-left p-2.5 rounded-md border transition-colors group flex items-start gap-3 cursor-pointer ${
                        item.unread
                          ? "bg-[#FAF7F2] hover:bg-white border-[#E2D9C8] hover:border-[#710912]/40"
                          : "bg-white hover:bg-[#FAF7F2] border-transparent hover:border-[#E2D9C8]"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-md flex items-center justify-center shrink-0 bg-white border border-[#E2D9C8]">
                        {getCategoryIcon(item.category)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`text-xs leading-snug group-hover:text-[#710912] ${
                              item.unread
                                ? "font-bold text-[#0D0D0D]"
                                : "font-semibold text-[#544942]"
                            }`}
                          >
                            {item.title}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] text-[#73655D] whitespace-nowrap">
                              {item.time}
                            </span>
                            {item.unread && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-[#710912] shrink-0"
                                title="Belum dibaca"
                              />
                            )}
                          </div>
                        </div>
                        <p className="text-[11px] text-[#544942] mt-0.5 leading-relaxed line-clamp-2">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="px-4 py-2.5 bg-[#FAF7F2] border-t border-[#E2D9C8] flex items-center justify-between">
                <span className="text-[11px] text-[#5C5854]">
                  Klik item untuk menandai dibaca
                </span>
                {userRole === "SUPER_ADMIN" && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowNotifications(false);
                      router.push("/admin/audit");
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#710912] hover:underline cursor-pointer"
                  >
                    <span>Log Audit</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-expanded={showProfileMenu}
            className={`flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 bg-[#FAF7F2] hover:bg-white border rounded-md transition-colors cursor-pointer ${
              showProfileMenu
                ? "border-[#710912] bg-white"
                : "border-[#E2D9C8] hover:border-[#710912]/40"
            }`}
          >
            <div className="w-7 h-7 rounded bg-[#710912] text-[#EFE5D2] flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5" />
            </div>

            <div className="hidden sm:block text-left">
              <div className="font-semibold text-xs text-[#0D0D0D] leading-tight">
                {userName}
              </div>
              <div className="text-[10px] text-[#5C5854] leading-tight">
                {userHandle}
              </div>
            </div>

            <ChevronDown
              className={`w-3.5 h-3.5 text-[#5C5854] transition-transform duration-150 ${
                showProfileMenu ? "rotate-180 text-[#710912]" : ""
              }`}
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg border border-[#E2D9C8] shadow-[0_12px_28px_rgba(26,26,26,0.1)] p-1.5 z-50">
              <div className="px-3 py-2 border-b border-[#E2D9C8] mb-1">
                <p className="font-serif font-bold text-xs text-[#0D0D0D]">
                  {userName}
                </p>
                <p className="text-[11px] text-[#5C5854]">{roleSubtitle}</p>
              </div>

              {(userRole === "SUPER_ADMIN" || userRole === "ADMIN") && (
                <Link
                  href="/admin/users"
                  onClick={() => setShowProfileMenu(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-[#544942] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Manajemen Pengguna</span>
                </Link>
              )}

              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowProfileMenu(false)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-[#544942] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Kunjungi Portal Publik</span>
              </Link>

              <div className="px-3 py-2 text-[11px] text-[#5C5854] flex items-center gap-2 border-t border-[#E2D9C8] mt-1">
                <Shield className="w-3.5 h-3.5 text-emerald-700" />
                <span>Sesi Terautentikasi</span>
              </div>

              <form action={logoutAction} className="mt-1">
                <button
                  type="submit"
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
