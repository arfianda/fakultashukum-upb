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
  ArrowUpRight,
  ChevronDown,
  MapPin,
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
  const baseDay = base.getUTCDay(); // 0 = Sun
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

  const roleSubtitleMap: Record<string, string> = {
    SUPER_ADMIN:
      "Ringkasan operasional akademik & publikasi hukum (SuperAdmin)",
    ADMIN:
      "Ringkasan pengelolaan portal akademik & publikasi Fakultas Hukum UPB (Admin)",
    DEKAN:
      "Ringkasan eksekutif pimpinan dekanat, capaian riset, dan jadwal lab Fakultas Hukum UPB",
    WADEK:
      "Ringkasan eksekutif pimpinan program studi, pengawasan akademik, dan jadwal lab Fakultas Hukum UPB",
    MAHASISWA:
      "Portal akademik mahasiswa, jadwal Lab Peradilan Semu, dan informasi Fakultas Hukum UPB",
  };
  const greetingSubtitle =
    roleSubtitleMap[activeRole] ||
    "Ringkasan operasional akademik & publikasi hukum Fakultas Hukum UPB";

  const currentHour = getJakartaHour();
  const greeting =
    currentHour < 12
      ? "Selamat Pagi"
      : currentHour < 15
      ? "Selamat Siang"
      : currentHour < 18
      ? "Selamat Sore"
      : "Selamat Malam";

  // Quick Create dropdown state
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
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Weekly calendar state (100% real-time, anchored to serverTodayIso)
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

  // Filter events for the selected date (and check week events)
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

  // Weekly publication bar chart
  const weeklyDays = summary.weeklyPublications.days;
  const maxBarCount = Math.max(...weeklyDays.map((d) => d.count), 0);
  const [activeBarIndex, setActiveBarIndex] = useState(
    Math.max(0, weeklyDays.length - 1)
  );

  // Timeline selection state
  const [activeTimelineId, setActiveTimelineId] = useState<number | null>(null);
  const timelineEvents = eventsOnSelectedDate.slice(0, 4);
  const activeTimelineEvent =
    timelineEvents.find((e) => e.id === activeTimelineId) ||
    timelineEvents[0] ||
    null;

  // Monthly publication progress
  const publishedMonth = summary.kpi.publishedPostsThisMonth;
  const monthlyTarget = summary.kpi.monthlyPublicationTarget;
  const progressPercent = Math.min(100, (publishedMonth / monthlyTarget) * 100);

  const renderActionButton = (item: ActionQueueItem) => {
    const className =
      "text-xs font-semibold text-[#0D0D0D] bg-[#FAF7F2] border border-[#E2D9C8] group-hover:bg-[#710912] group-hover:border-[#710912] group-hover:text-white px-3 py-1 rounded-full transition-all whitespace-nowrap shrink-0";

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
      {/* Greeting and Quick Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0D0D0D] tracking-tight">
            {greeting}, {displayName}
          </h1>
          <p className="text-xs text-[#73655D] mt-0.5">{greetingSubtitle}</p>
        </div>

        <div className="relative self-start sm:self-auto" ref={createMenuRef}>
          <div className="inline-flex items-center rounded-full bg-[#0D0D0D] shadow-sm overflow-hidden">
            <Link
              href="/admin/berita/baru"
              className="inline-flex items-center gap-2 pl-5 pr-3 py-2.5 hover:bg-[#710912] text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Konten</span>
            </Link>
            <button
              type="button"
              onClick={() => setCreateMenuOpen((prev) => !prev)}
              aria-label="Pilihan tambah konten cepat"
              aria-expanded={createMenuOpen}
              className="pr-3.5 pl-2 py-2.5 border-l border-white/15 hover:bg-[#710912] text-white transition-colors cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {createMenuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-[#E2D9C8] shadow-[0_14px_32px_rgba(28,27,27,0.12)] p-1.5 z-30 animate-dropdown">
              <Link
                href="/admin/berita/baru"
                onClick={() => setCreateMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors"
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
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors cursor-pointer text-left"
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
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0D0D0D] hover:bg-[#FAF7F2] hover:text-[#710912] transition-colors cursor-pointer text-left"
              >
                <Users className="w-4 h-4 text-[#710912]" />
                <span>Tambah Dosen</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Primary 3-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Highlight Card + Weekly Activity */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Card 1: Highlight Maroon Gradient Banner */}
          <div
            onClick={() => onNavigateToTab("articles")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onNavigateToTab("articles");
              }
            }}
            className="group rounded-3xl bg-gradient-to-br from-[#710912] via-[#48060B] to-[#362822] text-white p-6 shadow-[0_8px_24px_rgba(128,0,0,0.18)] hover:shadow-[0_16px_36px_rgba(113,9,18,0.28)] hover:-translate-y-0.5 ring-1 ring-white/10 hover:ring-[#C28D39]/50 transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[190px] cursor-pointer"
          >
            {/* Ambient subtle glow */}
            <div className="absolute -right-8 -top-8 w-36 h-36 bg-[#C28D39]/20 group-hover:bg-[#C28D39]/35 rounded-full blur-2xl pointer-events-none transition-colors duration-300" />

            {/* Top row */}
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-white/10 group-hover:bg-white/20 flex items-center justify-center text-[#EFE5D2] transition-colors">
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-medium text-white/90 tracking-wide">
                  Target Publikasi Naskah
                </span>
              </div>
              <span
                className="w-7 h-7 rounded-full bg-white/10 group-hover:bg-white/20 flex items-center justify-center text-white/80 group-hover:text-white transition-all"
                title="Kelola Publikasi Naskah"
              >
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </div>

            {/* Counter and latest publication */}
            <div className="my-4 relative z-10">
              <div className="flex items-baseline justify-between gap-3">
                <div className="shrink-0">
                  <span className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    {publishedMonth} / {monthlyTarget}
                  </span>
                  <span className="text-xs text-white/75 ml-2 font-medium">
                    terbit
                  </span>
                </div>
                <div className="text-right min-w-0">
                  {publishedMonth > 0 && summary.latestPublishedPost ? (
                    <>
                      <div className="text-[11px] font-semibold text-[#EFE5D2] group-hover:underline truncate max-w-[160px] ml-auto">
                        {summary.latestPublishedPost.title}
                      </div>
                      <div className="text-[11px] text-white/70">
                        Terbit {summary.latestPublishedPost.publishedAtLabel}
                      </div>
                    </>
                  ) : (
                    <div className="text-[11px] text-white/75 italic">
                      Belum ada publikasi bulan ini
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="relative z-10">
              <div className="w-full h-3 rounded-full bg-black/25 p-0.5 overflow-hidden flex">
                <div
                  className="h-full rounded-full bg-white transition-all duration-500"
                  style={{
                    width: `${progressPercent * 0.6}%`,
                  }}
                />
                <div
                  className="h-full rounded-r-full striped-bar-light transition-all duration-500 opacity-80"
                  style={{
                    width: `${progressPercent * 0.4}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Weekly Activity Bar Chart */}
          <div className="rounded-3xl bg-white border border-[#E2D9C8] hover:border-[#D0C2AD] shadow-[0_2px_16px_rgba(28,27,27,0.03)] hover:shadow-[0_10px_28px_rgba(28,27,27,0.07)] transition-all duration-200 p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-[#FAF7F2] gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#710912]" />
                <span className="text-xs font-bold text-[#0D0D0D]">
                  Aktivitas Publikasi &amp; Riset
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E2D9C8] text-[10px] font-semibold text-[#710912] shrink-0">
                {summary.weeklyPublications.totalLast7Days} naskah (7 hari)
              </span>
            </div>

            {/* Interactive Pill Bar Chart */}
            <div className="pt-5 pb-1">
              <div className="flex items-end justify-between gap-2 h-32 px-2">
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
                      className="group/bar flex-1 flex flex-col items-center gap-2 cursor-pointer focus:outline-none"
                      title={`${item.dayLabel} (${item.dateIso}): ${item.desc}`}
                    >
                      <div className="relative w-full max-w-[28px] h-28 bg-[#FAF7F2] group-hover/bar:bg-[#EFE5D2]/60 rounded-full flex flex-col justify-end p-0.5 overflow-hidden border border-transparent group-hover/bar:border-[#E2D9C8] transition-all">
                        <div
                          className={`w-full rounded-full transition-all duration-300 ${
                            item.count === 0
                              ? "bg-[#E2D9C8]/70"
                              : isActive
                              ? "bg-[#710912] shadow-sm shadow-[#710912]/30"
                              : "striped-bar-maroon bg-[#F0ECE4] group-hover/bar:bg-[#C28D39]/50"
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs transition-colors ${
                          isActive
                            ? "text-[#710912] font-bold"
                            : "text-[#73655D] font-semibold group-hover/bar:text-[#0D0D0D]"
                        }`}
                      >
                        {item.dayLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 text-center text-[11px] text-[#73655D]">
                {maxBarCount === 0 ? (
                  <span>Belum ada aktivitas publikasi minggu ini</span>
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

        {/* Center Column: Appointments / Agenda */}
        <div className="lg:col-span-4 rounded-3xl bg-white border border-[#E2D9C8] hover:border-[#D0C2AD] shadow-[0_2px_16px_rgba(28,27,27,0.03)] hover:shadow-[0_10px_28px_rgba(28,27,27,0.07)] transition-all duration-200 p-5 flex flex-col justify-between">
          <div>
            {/* Header with Navigation Arrows */}
            <div className="flex items-center justify-between pb-4 border-b border-[#FAF7F2]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#710912]" />
                <span className="text-xs font-bold text-[#0D0D0D]">
                  Jadwal Lab Peradilan Semu
                </span>
              </div>
              <div className="flex items-center gap-1 text-[#73655D]">
                <button
                  type="button"
                  onClick={() => handleShiftWeek(-1)}
                  className="w-6 h-6 rounded-full hover:bg-[#FAF7F2] hover:text-[#710912] flex items-center justify-center transition-colors cursor-pointer"
                  title="Minggu sebelumnya"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                {weekOffset !== 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setWeekOffset(0);
                      setSelectedDateIso(summary.serverTodayIso);
                    }}
                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FAF7F2] hover:bg-[#EFE5D2] text-[#710912] transition-colors cursor-pointer"
                  >
                    Hari ini
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleShiftWeek(1)}
                  className="w-6 h-6 rounded-full hover:bg-[#FAF7F2] hover:text-[#710912] flex items-center justify-center transition-colors cursor-pointer"
                  title="Minggu berikutnya"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Dynamic Real-Time Mini Week Bar */}
            <div className="flex items-center justify-between py-4">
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
                    className={`flex flex-col items-center py-1.5 px-2.5 rounded-2xl border transition-all duration-200 cursor-pointer relative ${
                      isSelected
                        ? "bg-white border-2 border-[#0D0D0D] shadow-xs -translate-y-0.5"
                        : isToday
                        ? "border-[#710912]/30 bg-[#FAF7F2] hover:border-[#710912]"
                        : "border-transparent hover:bg-[#FAF7F2] hover:border-[#E2D9C8] hover:-translate-y-0.5"
                    }`}
                  >
                    <span className="text-xs text-[#73655D]">{w.day}</span>
                    <span
                      className={`text-xs font-bold mt-0.5 ${
                        isSelected
                          ? "text-[#0D0D0D]"
                          : isToday
                          ? "text-[#710912]"
                          : "text-[#544942]"
                      }`}
                    >
                      {w.date}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1 ${
                        hasEvents ? "bg-[#710912]" : "bg-transparent"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Filter toggle if week has events */}
            {eventsInCurrentWeek.length > 0 && (
              <div className="flex items-center justify-between text-[11px] text-[#73655D] mb-2">
                <span>
                  {showAllWeekEvents
                    ? `Semua agenda minggu ini (${eventsInCurrentWeek.length})`
                    : selectedDayInfo?.shortLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllWeekEvents((prev) => !prev)}
                  className="font-semibold text-[#710912] hover:underline cursor-pointer"
                >
                  {showAllWeekEvents ? "Filter per tanggal" : "Lihat minggu ini"}
                </button>
              </div>
            )}

            {/* Real Events List or Clean Empty State */}
            <div className="space-y-3 mt-2">
              {displayedEvents.length === 0 ? (
                <div className="py-8 px-4 rounded-2xl bg-[#FAF7F2]/70 border border-dashed border-[#E2D9C8] text-center space-y-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-white border border-[#E2D9C8] flex items-center justify-center mx-auto text-[#710912]">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#0D0D0D]">
                      Tidak ada agenda pada{" "}
                      {showAllWeekEvents
                        ? "minggu ini"
                        : selectedDayInfo?.shortLabel}
                    </p>
                    <p className="text-[11px] text-[#73655D] mt-0.5">
                      Jadwal praktik sidang semu, sesi laboratorium, atau agenda terkait akan tampil di sini.
                    </p>
                  </div>
                  {activeRole !== "MAHASISWA" && (
                    <button
                      type="button"
                      onClick={() => onOpenCreateModal("event")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Jadwal</span>
                    </button>
                  )}
                </div>
              ) : (
                displayedEvents.slice(0, 3).map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => onNavigateToTab("agenda")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onNavigateToTab("agenda");
                      }
                    }}
                    className="group p-3.5 rounded-2xl bg-[#FAF7F2]/80 hover:bg-white border border-[#E2D9C8] hover:border-[#710912]/40 hover:shadow-[0_8px_20px_rgba(113,9,18,0.07)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    <div className="text-xs text-[#73655D] font-medium mb-1.5 flex items-center justify-between gap-2">
                      <span className="truncate">
                        {ev.eventDate} &bull; {ev.time}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded-md shrink-0 ${
                          ev.status === "PUBLISHED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {ev.status === "PUBLISHED" ? "Terpublikasi" : "Draf"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full border border-[#C28D39]/40 bg-[#710912] text-[#EFE5D2] flex items-center justify-center font-bold text-xs shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                          <span>{getInitials(ev.speaker || ev.title)}</span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-serif font-bold text-xs text-[#0D0D0D] group-hover:text-[#710912] transition-colors truncate">
                            {ev.title}
                          </h4>
                          <p className="text-[11px] text-[#73655D] truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span>{ev.location}</span>
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#9C8F85] group-hover:text-[#710912] shrink-0 transition-colors" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToTab("agenda")}
            className="w-full mt-4 py-2 rounded-xl hover:bg-[#FAF7F2] text-center text-xs font-semibold text-[#710912] hover:text-[#48060B] transition-colors cursor-pointer"
          >
            Buka Kalender Lengkap &rarr;
          </button>
        </div>

        {/* Right Column: Dynamic Action Queue */}
        <div className="lg:col-span-4 rounded-3xl bg-white border border-[#E2D9C8] hover:border-[#D0C2AD] shadow-[0_2px_16px_rgba(28,27,27,0.03)] hover:shadow-[0_10px_28px_rgba(28,27,27,0.07)] transition-all duration-200 p-5 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#FAF7F2]">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-bold text-[#0D0D0D]">
                  Peringatan &amp; Tugas Berkas
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab("articles")}
                className="text-xs font-semibold text-[#73655D] hover:text-[#710912] transition-colors cursor-pointer"
              >
                Kelola
              </button>
            </div>

            {/* Dynamic Action Queue Items or Positive Empty State */}
            <div className="space-y-1.5 mt-2">
              {summary.actionQueue.items.length === 0 ? (
                <div className="py-10 px-4 text-center space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-700">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-[#0D0D0D]">
                    Semua berkas dan tugas telah ditangani
                  </p>
                  <p className="text-[11px] text-[#73655D]">
                    Tidak ada draf artikel, konsultasi KLBH tertunda, atau agenda mendesak saat ini.
                  </p>
                </div>
              ) : (
                summary.actionQueue.items.map((item) => {
                  const Icon =
                    item.kind === "klbh"
                      ? Scale
                      : item.kind === "draft_post"
                      ? FileText
                      : Calendar;
                  return (
                    <div
                      key={item.id}
                      className="group -mx-1 px-2.5 py-2.5 rounded-2xl border border-transparent hover:border-[#E2D9C8] hover:bg-[#FAF7F2] transition-all duration-200 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                            item.kind === "klbh"
                              ? "bg-rose-50 text-rose-600 border border-rose-100"
                              : item.kind === "draft_post"
                              ? "bg-amber-50 text-amber-700 border border-amber-100"
                              : "bg-[#EFE5D2]/70 text-[#710912] border border-[#E2D9C8]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        <div className="min-w-0">
                          <div className="font-serif font-bold text-xs text-[#0D0D0D] group-hover:text-[#710912] transition-colors truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-[#73655D] truncate mt-0.5">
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

          <div className="pt-3 mt-2 border-t border-[#FAF7F2] flex items-center justify-between text-xs text-[#73655D]">
            <span>Antrean Tugas Aktif</span>
            <span className="font-semibold text-[#0D0D0D]">
              {summary.actionQueue.totalCount} tugas
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Card: Daily Timeline Schedule */}
      <div className="rounded-3xl bg-white border border-[#E2D9C8] hover:border-[#D0C2AD] shadow-[0_2px_16px_rgba(28,27,27,0.03)] hover:shadow-[0_10px_28px_rgba(28,27,27,0.06)] transition-all duration-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-[#FAF7F2] gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleShiftWeek(-1)}
              className="w-7 h-7 rounded-full hover:bg-[#FAF7F2] hover:text-[#710912] flex items-center justify-center text-[#73655D] transition-colors cursor-pointer"
              title="Minggu sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-serif font-bold text-sm sm:text-base text-[#0D0D0D]">
              {selectedDayInfo?.label}
            </span>
            <button
              type="button"
              onClick={() => handleShiftWeek(1)}
              className="w-7 h-7 rounded-full hover:bg-[#FAF7F2] hover:text-[#710912] flex items-center justify-center text-[#73655D] transition-colors cursor-pointer"
              title="Minggu berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToTab("agenda")}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF7F2] hover:bg-[#710912] border border-[#E2D9C8] hover:border-[#710912] text-xs font-semibold text-[#0D0D0D] hover:text-white transition-all cursor-pointer self-start sm:self-auto"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>
              {activeRole === "MAHASISWA"
                ? "Lihat Semua Jadwal"
                : "Kelola Semua Jadwal"}
            </span>
          </button>
        </div>

        {timelineEvents.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-xs font-semibold text-[#0D0D0D]">
              Belum ada jadwal terpasang untuk {selectedDayInfo?.shortLabel}
            </p>
            <p className="text-[11px] text-[#73655D]">
              Pilih tanggal lain pada kalender mingguan atau tambahkan jadwal lab peradilan semu baru.
            </p>
          </div>
        ) : (
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {timelineEvents.map((ev) => {
              const isSelected = activeTimelineEvent?.id === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setActiveTimelineId(ev.id)}
                  className={`flex items-start gap-3 p-3.5 rounded-2xl text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-white border-2 border-[#710912] shadow-[0_8px_20px_rgba(113,9,18,0.12)]"
                      : "bg-[#FAF7F2] hover:bg-white border border-[#E2D9C8] hover:border-[#710912]/50"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "bg-[#710912] text-[#EFE5D2]"
                        : "bg-[#EFE5D2] text-[#710912]"
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`font-serif font-bold text-xs truncate ${
                        isSelected ? "text-[#710912]" : "text-[#0D0D0D]"
                      }`}
                    >
                      {ev.title}
                    </div>
                    <div className="text-[11px] text-[#73655D] mt-0.5">
                      {ev.time} &bull; {ev.location}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
