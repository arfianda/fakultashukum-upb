"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Calendar,
  FileText,
  Users,
  Scale,
  ChevronDown,
  MapPin,
  FileSignature,
} from "lucide-react";
import { EventItem } from "@/data/initialData";
import type { DashboardSummary, ActionQueueItem } from "@/lib/admin-dashboard";

interface AdminOverviewViewProps {
  events: EventItem[];
  summary: DashboardSummary;
  onOpenCreateModal: (tab?: "post" | "event" | "faculty") => void;
  onNavigateToTab: (tab: "articles" | "agenda" | "faculty" | "klbh") => void;
  currentUser?: {
    name: string;
    email: string;
    role: string;
    roleLabel: string;
  };
}

const SHORT_DAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;
const LONG_DAYS_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;
const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

function parseIsoDateUtc(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatIsoUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getWeekDaysForOffset(todayIso: string, weekOffset: number) {
  const base = parseIsoDateUtc(todayIso);
  const baseDay = base.getUTCDay();
  const sunday = new Date(base);
  sunday.setUTCDate(base.getUTCDate() - baseDay + weekOffset * 7);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setUTCDate(sunday.getUTCDate() + i);
    const iso = formatIsoUtc(d);
    const dayIdx = d.getUTCDay();
    return {
      iso,
      day: SHORT_DAYS_ID[dayIdx],
      date: d.getUTCDate(),
      label: `${LONG_DAYS_ID[dayIdx]}, ${d.getUTCDate()} ${MONTHS_ID[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
      shortLabel: `${LONG_DAYS_ID[dayIdx]}, ${d.getUTCDate()} ${MONTHS_ID[d.getUTCMonth()]}`,
    };
  });
}

function getJakartaHour(): number {
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    hour12: false,
  }).format(new Date());
  return Number(hourStr) || 9;
}

function getInitials(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "FH";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function AdminOverviewView({
  events,
  summary,
  onOpenCreateModal,
  onNavigateToTab,
  currentUser,
}: AdminOverviewViewProps) {
  const { data: session } = useSession();
  const displayName =
    currentUser?.name || session?.user?.name || "Sivitas FH UPB";
  const activeRole =
    currentUser?.role ||
    (session?.user as { role?: string })?.role ||
    "MAHASISWA";

  const isAdminGroup = ["SUPER_ADMIN", "ADMIN", "DEKAN", "WADEK"].includes(
    activeRole
  );
  const isReadOnlyScheduleRole = !isAdminGroup;

  const roleSubtitleMap: Record<string, string> = {
    SUPER_ADMIN:
      "Akses penuh pengelolaan dan pengujian seluruh fitur admin maupun pengguna.",
    ADMIN:
      "Pengelolaan berita, agenda, verifikasi E-Sign, dan akun Fakultas Hukum UPB.",
    DEKAN:
      "Ringkasan pimpinan dekanat, pengesahan E-Sign, dan pemantauan akademik.",
    WADEK:
      "Ringkasan pimpinan program studi, pengesahan E-Sign, dan pemantauan akademik.",
    DOSEN:
      "Lihat jadwal Lab Peradilan Semu dan ajukan tanda tangan elektronik Anda.",
    MAHASISWA:
      "Lihat jadwal Lab Peradilan Semu dan ajukan tanda tangan elektronik Anda.",
  };
  const greetingSubtitle =
    roleSubtitleMap[activeRole] ||
    "Ringkasan operasional Fakultas Hukum UPB.";

  const currentHour = getJakartaHour();
  const greeting =
    currentHour < 12
      ? "Selamat Pagi"
      : currentHour < 15
      ? "Selamat Siang"
      : currentHour < 18
      ? "Selamat Sore"
      : "Selamat Malam";

  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const createMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        createMenuRef.current &&
        !createMenuRef.current.contains(e.target as Node)
      ) {
        setCreateMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCreateMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDateIso, setSelectedDateIso] = useState(
    summary.serverTodayIso
  );
  const weekDays = getWeekDaysForOffset(summary.serverTodayIso, weekOffset);
  const selectedDayInfo =
    weekDays.find((w) => w.iso === selectedDateIso) || weekDays[0];

  const handleShiftWeek = (delta: number) => {
    const nextOffset = weekOffset + delta;
    setWeekOffset(nextOffset);
    const nextWeek = getWeekDaysForOffset(summary.serverTodayIso, nextOffset);
    const currentIdx = weekDays.findIndex((w) => w.iso === selectedDateIso);
    const targetDay = nextWeek[currentIdx >= 0 ? currentIdx : 0];
    if (targetDay) {
      setSelectedDateIso(targetDay.iso);
    }
  };

  const eventsOnSelectedDate = events.filter(
    (ev) => ev.isoDate === selectedDateIso
  );
  const weekIsoSet = new Set(weekDays.map((w) => w.iso));
  const eventsInCurrentWeek = events.filter(
    (ev) => ev.isoDate && weekIsoSet.has(ev.isoDate)
  );
  const [showAllWeekEvents, setShowAllWeekEvents] = useState(false);

  const displayedEvents = showAllWeekEvents
    ? eventsInCurrentWeek
    : eventsOnSelectedDate;

  const weeklyDays = summary.weeklyPublications.days;
  const maxBarCount = Math.max(...weeklyDays.map((d) => d.count), 0);
  const [activeBarIndex, setActiveBarIndex] = useState(
    Math.max(0, weeklyDays.length - 1)
  );

  const publishedMonth = summary.kpi.publishedPostsThisMonth;
  const monthlyTarget = summary.kpi.monthlyPublicationTarget;
  const progressPercent = Math.min(100, (publishedMonth / monthlyTarget) * 100);

  const renderActionButton = (item: ActionQueueItem) => {
    const className =
      "text-xs font-semibold text-[#0D0D0D] bg-[#FAF7F2] border border-[#E2D9C8] hover:bg-[#710912] hover:border-[#710912] hover:text-white px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0";

    if (item.href) {
      return (
        <Link href={item.href} className={className}>
          {item.actionLabel}
        </Link>
      );
    }

    return (
      <button
        type="button"
        onClick={() => {
          if (item.targetTab) {
            onNavigateToTab(item.targetTab);
          }
        }}
        className={`${className} cursor-pointer`}
      >
        {item.actionLabel}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0D0D0D] tracking-tight">
            {greeting}, {displayName}
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5854] mt-1">
            {greetingSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Link
            href="/admin/esign"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#E2D9C8] bg-white hover:border-[#710912] hover:text-[#710912] text-[#0D0D0D] text-xs font-semibold transition-colors"
          >
            <FileSignature className="w-4 h-4" />
            <span>Layanan E-Sign</span>
          </Link>

          {!isReadOnlyScheduleRole && (
            <div className="relative" ref={createMenuRef}>
              <div className="inline-flex items-center rounded-md bg-[#710912] overflow-hidden">
                <Link
                  href="/admin/berita/baru"
                  className="inline-flex items-center gap-2 pl-4 pr-3 py-2.5 hover:bg-[#570000] text-white text-xs font-semibold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Konten</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setCreateMenuOpen((prev) => !prev)}
                  aria-label="Pilihan tambah konten cepat"
                  aria-expanded={createMenuOpen}
                  className="pr-3 pl-2 py-2.5 border-l border-white/20 hover:bg-[#570000] text-white transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {createMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg border border-[#E2D9C8] shadow-[0_12px_28px_rgba(26,26,26,0.1)] p-1.5 z-30">
                  <Link
                    href="/admin/berita/baru"
                    onClick={() => setCreateMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors"
                  >
                    <FileText className="w-4 h-4 text-[#710912]" />
                    <span>Tulis Berita Baru</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateMenuOpen(false);
                      onOpenCreateModal("event");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors cursor-pointer text-left"
                  >
                    <Calendar className="w-4 h-4 text-[#710912]" />
                    <span>Buat Agenda</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateMenuOpen(false);
                      onOpenCreateModal("faculty");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors cursor-pointer text-left"
                  >
                    <Users className="w-4 h-4 text-[#710912]" />
                    <span>Tambah Dosen</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Primary Workspace Grid: Prioritas Tugas + Jadwal Lab Peradilan Semu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 rounded-lg bg-white border border-[#E2D9C8] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-[#E2D9C8]">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <h2 className="text-sm font-bold text-[#0D0D0D]">
                  Antrean Tugas &amp; Tindak Lanjut
                </h2>
              </div>
              {isAdminGroup && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab("articles")}
                  className="text-xs font-semibold text-[#710912] hover:underline cursor-pointer"
                >
                  Kelola naskah
                </button>
              )}
            </div>

            <div className="divide-y divide-[#F0EDE6] mt-1">
              {summary.actionQueue.items.length === 0 ? (
                <div className="py-10 px-4 text-center space-y-2">
                  <div className="w-10 h-10 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-700">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-[#0D0D0D]">
                    Tidak ada tugas tertunda
                  </p>
                  <p className="text-[11px] text-[#5C5854]">
                    Seluruh pengajuan E-Sign, draf artikel, dan berkas KLBH sudah ditangani.
                  </p>
                </div>
              ) : (
                summary.actionQueue.items.map((item) => {
                  const Icon =
                    item.kind === "esign"
                      ? FileSignature
                      : item.kind === "klbh"
                      ? Scale
                      : item.kind === "draft_post"
                      ? FileText
                      : Calendar;
                  return (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 border ${
                            item.kind === "esign"
                              ? "bg-[#FAF7F2] text-[#710912] border-[#710912]/25"
                              : item.kind === "klbh"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : item.kind === "draft_post"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-[#EFE5D2]/60 text-[#710912] border-[#E2D9C8]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        <div className="min-w-0">
                          <div className="font-serif font-bold text-xs text-[#0D0D0D] truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-[#5C5854] truncate mt-0.5">
                            <span className="font-medium text-[#710912]">
                              {item.urgency}
                            </span>{" "}
                            &bull; {item.subtitle}
                          </div>
                        </div>
                      </div>

                      {renderActionButton(item)}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-3 mt-2 border-t border-[#E2D9C8] flex items-center justify-between text-xs text-[#5C5854]">
            <span>Total Antrean Aktif</span>
            <span className="font-semibold text-[#0D0D0D]">
              {summary.actionQueue.totalCount} tugas
            </span>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-lg bg-white border border-[#E2D9C8] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-[#E2D9C8] gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Calendar className="w-4 h-4 text-[#710912] shrink-0" />
                <h2 className="text-sm font-bold text-[#0D0D0D] truncate">
                  Jadwal Lab Peradilan Semu
                </h2>
              </div>
              <div className="flex items-center gap-1 text-[#5C5854] shrink-0">
                <button
                  type="button"
                  onClick={() => handleShiftWeek(-1)}
                  aria-label="Minggu sebelumnya"
                  className="w-8 h-8 rounded-md hover:bg-[#FAF7F2] hover:text-[#710912] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {weekOffset !== 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setWeekOffset(0);
                      setSelectedDateIso(summary.serverTodayIso);
                    }}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#FAF7F2] hover:bg-[#EFE5D2] border border-[#E2D9C8] text-[#710912] transition-colors cursor-pointer"
                  >
                    Hari ini
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleShiftWeek(1)}
                  aria-label="Minggu berikutnya"
                  className="w-8 h-8 rounded-md hover:bg-[#FAF7F2] hover:text-[#710912] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 py-4">
              {weekDays.map((w) => {
                const isSelected = w.iso === selectedDateIso && !showAllWeekEvents;
                const isToday = w.iso === summary.serverTodayIso;
                const hasEvents = events.some((ev) => ev.isoDate === w.iso);
                return (
                  <button
                    key={w.iso}
                    type="button"
                    onClick={() => {
                      setShowAllWeekEvents(false);
                      setSelectedDateIso(w.iso);
                    }}
                    className={`flex flex-col items-center py-2 px-1 rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#710912] border-[#710912] text-white"
                        : isToday
                        ? "border-[#C28D39] bg-[#FAF7F2] text-[#0D0D0D]"
                        : "border-[#E2D9C8] bg-white hover:bg-[#FAF7F2] text-[#544942]"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-semibold ${
                        isSelected ? "text-[#EFE5D2]" : "text-[#5C5854]"
                      }`}
                    >
                      {w.day}
                    </span>
                    <span className="text-xs font-bold mt-0.5">{w.date}</span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1 ${
                        hasEvents
                          ? isSelected
                            ? "bg-[#EFE5D2]"
                            : "bg-[#710912]"
                          : "bg-transparent"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-[#5C5854] mb-3">
              <span>
                {showAllWeekEvents
                  ? `Semua jadwal minggu ini (${eventsInCurrentWeek.length})`
                  : selectedDayInfo?.label}
              </span>
              {eventsInCurrentWeek.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllWeekEvents((prev) => !prev)}
                  className="font-semibold text-[#710912] hover:underline cursor-pointer"
                >
                  {showAllWeekEvents ? "Filter per tanggal" : "Lihat minggu ini"}
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {displayedEvents.length === 0 ? (
                <div className="py-8 px-4 rounded-md bg-[#FAF7F2] border border-dashed border-[#E2D9C8] text-center space-y-2">
                  <p className="text-xs font-semibold text-[#0D0D0D]">
                    Tidak ada jadwal pada{" "}
                    {showAllWeekEvents
                      ? "minggu ini"
                      : selectedDayInfo?.shortLabel}
                  </p>
                  <p className="text-[11px] text-[#5C5854]">
                    Jadwal praktik sidang semu dan sesi laboratorium akan muncul di sini saat tersedia.
                  </p>
                  {!isReadOnlyScheduleRole && (
                    <button
                      type="button"
                      onClick={() => onOpenCreateModal("event")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Jadwal</span>
                    </button>
                  )}
                </div>
              ) : (
                displayedEvents.slice(0, 4).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onNavigateToTab("agenda")}
                    className="w-full text-left p-3.5 rounded-md bg-[#FAF7F2] hover:bg-white border border-[#E2D9C8] hover:border-[#710912] transition-colors cursor-pointer"
                  >
                    <div className="text-[11px] text-[#5C5854] font-medium mb-1.5 flex items-center justify-between gap-2">
                      <span className="truncate">
                        {ev.eventDate} &bull; {ev.time}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded shrink-0 ${
                          ev.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {ev.status === "PUBLISHED" ? "Terpublikasi" : "Draf"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-[#710912] text-[#EFE5D2] flex items-center justify-center font-bold text-xs shrink-0">
                        {getInitials(ev.speaker || ev.title)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-serif font-bold text-xs text-[#0D0D0D] truncate">
                          {ev.title}
                        </h3>
                        <p className="text-[11px] text-[#5C5854] truncate flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{ev.location}</span>
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 mt-4 border-t border-[#E2D9C8] flex items-center justify-end">
            <button
              type="button"
              onClick={() => onNavigateToTab("agenda")}
              className="text-xs font-semibold text-[#710912] hover:underline cursor-pointer"
            >
              {isReadOnlyScheduleRole
                ? "Buka Kalender Lengkap"
                : "Kelola Semua Jadwal"}
            </button>
          </div>
        </section>
      </div>

      {/* Publication Metrics Row (Admin Group Only) */}
      {isAdminGroup && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-lg bg-[#710912] text-white p-6 border border-[#570000] flex flex-col justify-between min-h-[180px]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#EFE5D2]" />
                <h2 className="text-xs font-semibold text-white tracking-wide">
                  Target Publikasi Bulan Ini
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab("articles")}
                className="text-xs font-medium text-[#EFE5D2] hover:underline cursor-pointer"
              >
                Kelola
              </button>
            </div>

            <div className="my-4">
              <div className="flex items-baseline justify-between gap-3">
                <div className="shrink-0">
                  <span className="font-serif text-3xl sm:text-4xl font-bold text-white">
                    {publishedMonth} / {monthlyTarget}
                  </span>
                  <span className="text-xs text-white/80 ml-2">terbit</span>
                </div>
                <div className="text-right min-w-0">
                  {publishedMonth > 0 && summary.latestPublishedPost ? (
                    <>
                      <div className="text-[11px] font-semibold text-[#EFE5D2] truncate max-w-[180px] ml-auto">
                        {summary.latestPublishedPost.title}
                      </div>
                      <div className="text-[11px] text-white/75">
                        Terbit {summary.latestPublishedPost.publishedAtLabel}
                      </div>
                    </>
                  ) : (
                    <div className="text-[11px] text-white/80">
                      Belum ada publikasi bulan ini
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="w-full h-2.5 rounded-sm bg-black/25 overflow-hidden">
              <div
                className="h-full bg-[#EFE5D2] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="lg:col-span-7 rounded-lg bg-white border border-[#E2D9C8] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D9C8] gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#710912]" />
                <h2 className="text-xs font-bold text-[#0D0D0D]">
                  Berapa naskah terbit dalam 7 hari terakhir?
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#E2D9C8] text-[11px] font-semibold text-[#710912] shrink-0">
                {summary.weeklyPublications.totalLast7Days} naskah
              </span>
            </div>

            <div className="pt-5 pb-1">
              <div className="flex items-end justify-between gap-2 h-28 px-2">
                {weeklyDays.map((item, idx) => {
                  const isActive = idx === activeBarIndex;
                  const heightPercent =
                    maxBarCount > 0 && item.count > 0
                      ? Math.max(18, Math.round((item.count / maxBarCount) * 100))
                      : 10;
                  return (
                    <button
                      key={item.dateIso}
                      type="button"
                      onClick={() => setActiveBarIndex(idx)}
                      className="flex-1 flex flex-col items-center gap-2 cursor-pointer"
                      title={`${item.dayLabel} (${item.dateIso}): ${item.desc}`}
                    >
                      <div className="relative w-full max-w-[32px] h-24 bg-[#FAF7F2] rounded-sm flex flex-col justify-end p-0.5 overflow-hidden border border-[#E2D9C8]">
                        <div
                          className={`w-full rounded-sm transition-colors ${
                            item.count === 0
                              ? "bg-[#E2D9C8]"
                              : isActive
                              ? "bg-[#710912]"
                              : "bg-[#C28D39]/70"
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs ${
                          isActive
                            ? "text-[#710912] font-bold"
                            : "text-[#5C5854] font-medium"
                        }`}
                      >
                        {item.dayLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 text-center text-[11px] text-[#5C5854]">
                {maxBarCount === 0 ? (
                  <span>Belum ada publikasi dalam 7 hari terakhir</span>
                ) : (
                  <span>
                    {weeklyDays[activeBarIndex]?.dayLabel}:{" "}
                    <strong className="text-[#0D0D0D]">
                      {weeklyDays[activeBarIndex]?.desc}
                    </strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
