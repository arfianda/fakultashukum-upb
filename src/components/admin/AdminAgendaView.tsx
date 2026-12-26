"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Clock,
  MapPin,
  User,
  X,
  Trash2,
  Pencil,
} from "lucide-react";
import { EventItem } from "@/data/initialData";

interface AdminAgendaViewProps {
  events: EventItem[];
  serverTodayIso: string;
  onDeleteEvent: (id: number) => void;
  onEditEvent: (event: EventItem) => void;
  onToggleStatus: (event: EventItem) => void;
  onOpenCreateModal: () => void;
  readOnly?: boolean;
}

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

const WEEK_DAY_HEADERS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

interface CalendarCell {
  iso: string;
  day: number;
  isCurrentMonth: boolean;
  isWeekend: boolean;
  events: EventItem[];
}

function buildMonthGrid(
  year: number,
  monthZeroIndexed: number,
  eventsByIso: Map<string, EventItem[]>
): CalendarCell[] {
  const firstDay = new Date(Date.UTC(year, monthZeroIndexed, 1));
  // Convert Sunday=0..Saturday=6 to Monday=0..Sunday=6
  const startOffset = (firstDay.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthZeroIndexed + 1, 0)).getUTCDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(
      Date.UTC(year, monthZeroIndexed, 1 - startOffset + i)
    );
    const y = cellDate.getUTCFullYear();
    const m = String(cellDate.getUTCMonth() + 1).padStart(2, "0");
    const d = String(cellDate.getUTCDate()).padStart(2, "0");
    const iso = `${y}-${m}-${d}`;
    const dayOfWeek = cellDate.getUTCDay();
    const isCurrentMonth =
      cellDate.getUTCFullYear() === year &&
      cellDate.getUTCMonth() === monthZeroIndexed;

    cells.push({
      iso,
      day: cellDate.getUTCDate(),
      isCurrentMonth,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      events: eventsByIso.get(iso) ?? [],
    });
  }
  return cells;
}

export function AdminAgendaView({
  events,
  serverTodayIso,
  onDeleteEvent,
  onEditEvent,
  onToggleStatus,
  onOpenCreateModal,
  readOnly = false,
}: AdminAgendaViewProps) {
  const [todayYear, todayMonth] = serverTodayIso.split("-").map(Number);
  const [viewYear, setViewYear] = useState(todayYear || 2026);
  const [viewMonth, setViewMonth] = useState((todayMonth || 1) - 1); // 0-indexed

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">(
    "ALL"
  );
  const [activePopupEvent, setActivePopupEvent] = useState<EventItem | null>(null);

  useEffect(() => {
    if (!activePopupEvent) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePopupEvent(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePopupEvent]);

  const isCurrentRealMonth =
    viewYear === todayYear && viewMonth === (todayMonth || 1) - 1;

  const handleShiftMonth = (delta: number) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
    setActivePopupEvent(null);
  };

  const handleJumpToday = () => {
    setViewYear(todayYear || 2026);
    setViewMonth((todayMonth || 1) - 1);
    setActivePopupEvent(null);
  };

  const filteredEvents = events.filter((ev) => {
    const matchesStatus = statusFilter === "ALL" || ev.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q) ||
      ev.speaker.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const eventsByIso = new Map<string, EventItem[]>();
  for (const ev of filteredEvents) {
    if (!ev.isoDate) continue;
    const list = eventsByIso.get(ev.isoDate) ?? [];
    list.push(ev);
    eventsByIso.set(ev.isoDate, list);
  }

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const eventsInViewMonth = filteredEvents.filter((ev) =>
    ev.isoDate?.startsWith(monthPrefix)
  );

  const calendarCells = buildMonthGrid(viewYear, viewMonth, eventsByIso);
  const monthLabel = `${MONTHS_ID[viewMonth]} ${viewYear}`;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-[#E2D9C8] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleShiftMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="w-9 h-9 rounded-md hover:bg-[#FAF7F2] flex items-center justify-center text-[#5C5854] hover:text-[#710912] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-serif font-bold text-base sm:text-lg text-[#0D0D0D] min-w-[150px] text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => handleShiftMonth(1)}
            aria-label="Bulan berikutnya"
            className="w-9 h-9 rounded-md hover:bg-[#FAF7F2] flex items-center justify-center text-[#5C5854] hover:text-[#710912] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {!isCurrentRealMonth && (
            <button
              type="button"
              onClick={handleJumpToday}
              className="px-3 py-1.5 rounded-md bg-[#FAF7F2] hover:bg-[#EFE5D2] border border-[#E2D9C8] text-xs font-semibold text-[#710912] transition-colors cursor-pointer"
            >
              Bulan Ini
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#73655D]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari agenda, lokasi..."
              className="pl-8 pr-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-md text-xs text-[#0D0D0D] focus:border-[#710912] focus:bg-white w-44 sm:w-52"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#FAF7F2] rounded-md border border-[#E2D9C8]">
            {(["ALL", "PUBLISHED", "DRAFT"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  statusFilter === st
                    ? "bg-white text-[#0D0D0D] border border-[#E2D9C8]"
                    : "text-[#5C5854] hover:text-[#0D0D0D]"
                }`}
              >
                {st === "ALL" ? "Semua" : st === "PUBLISHED" ? "Terbit" : "Draf"}
              </button>
            ))}
          </div>

          {!readOnly && (
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Jadwalkan Agenda</span>
            </button>
          )}
        </div>
      </div>

      <div className="relative bg-white rounded-lg border border-[#E2D9C8] p-4 sm:p-6 overflow-hidden">
        {eventsInViewMonth.length === 0 && (
          <div className="mb-4 px-4 py-2.5 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#544942]">
              <Calendar className="w-4 h-4 text-[#710912] shrink-0" />
              <span>
                Belum ada jadwal pada bulan{" "}
                <strong className="text-[#0D0D0D]">{monthLabel}</strong>.
              </span>
            </div>
            {!readOnly && (
              <button
                type="button"
                onClick={onOpenCreateModal}
                className="text-xs font-semibold text-[#710912] hover:underline self-start sm:self-auto cursor-pointer"
              >
                Tambah Agenda
              </button>
            )}
          </div>
        )}

        {/* Day Header Row */}
        <div className="grid grid-cols-7 gap-2 pb-3 mb-2 border-b border-[#FAF7F2] text-center">
          {WEEK_DAY_HEADERS.map((header) => (
            <div key={header} className="text-xs font-bold text-[#73655D]">
              {header}
            </div>
          ))}
        </div>

        {/* 7-column Calendar Days Grid */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {calendarCells.map((cell) => {
            const hasEvents = cell.events.length > 0;
            const isToday = cell.iso === serverTodayIso;

            return (
              <div
                key={cell.iso}
                className={`min-h-[90px] sm:min-h-[115px] p-2 rounded-2xl border transition-all flex flex-col justify-between ${
                  isToday
                    ? "bg-[#EFE5D2]/50 border-[#C28D39] ring-2 ring-[#C28D39]/20"
                    : cell.isCurrentMonth
                    ? cell.isWeekend
                      ? "bg-[#FAF9F6] border-[#E2D9C8] hover:border-[#710912]/40"
                      : "bg-[#FCFBF9] border-[#E2D9C8] hover:border-[#710912]/40"
                    : "bg-[#FAF7F2]/40 border-transparent text-[#9C8F85]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      isToday
                        ? "w-6 h-6 rounded-full bg-[#710912] text-white flex items-center justify-center text-[11px]"
                        : cell.isCurrentMonth
                        ? "text-[#0D0D0D]"
                        : "text-[#9C8F85]"
                    }`}
                  >
                    {cell.day}
                  </span>
                  {hasEvents && !isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#710912]" />
                  )}
                </div>

                {/* Real Event tags inside cell */}
                <div className="space-y-1 mt-1">
                  {cell.events.slice(0, 2).map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setActivePopupEvent(ev)}
                      className={`w-full text-left p-1.5 rounded-xl text-[10px] font-semibold leading-tight transition-transform hover:scale-[1.02] truncate block cursor-pointer ${
                        ev.status === "DRAFT"
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : "bg-[#EFE5D2] text-[#710912] border border-[#E2D9C8]"
                      }`}
                    >
                      <div className="truncate">{ev.title}</div>
                      <div className="text-[9px] opacity-75 truncate">
                        {ev.time}
                      </div>
                    </button>
                  ))}
                  {cell.events.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setActivePopupEvent(cell.events[2])}
                      className="w-full text-left px-1.5 text-[10px] font-semibold text-[#710912] hover:underline cursor-pointer"
                    >
                      +{cell.events.length - 2} lainnya
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {activePopupEvent && (
          <div
            className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActivePopupEvent(null);
            }}
          >
            <div className="max-w-md w-full bg-white rounded-lg border border-[#E2D9C8] shadow-[0_16px_40px_rgba(26,26,26,0.16)] p-5">
              <div className="flex items-start justify-between mb-3 pb-3 border-b border-[#FAF7F2] gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        activePopupEvent.status === "PUBLISHED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {activePopupEvent.status === "PUBLISHED"
                        ? "Terpublikasi"
                        : "Draf"}
                    </span>
                  </div>
                  <h4 className="font-serif font-bold text-base text-[#0D0D0D] leading-snug">
                    {activePopupEvent.title}
                  </h4>
                </div>

                <button
                  type="button"
                  onClick={() => setActivePopupEvent(null)}
                  className="text-[#9C8F85] hover:text-[#0D0D0D] p-1 rounded-full hover:bg-[#FAF7F2] cursor-pointer shrink-0"
                  title="Tutup detail"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs text-[#544942] mb-4">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-3.5 h-3.5 text-[#710912] shrink-0" />
                  <span>{activePopupEvent.eventDate}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-3.5 h-3.5 text-[#710912] shrink-0" />
                  <span>{activePopupEvent.time}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#710912] shrink-0" />
                  <span>{activePopupEvent.location}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <User className="w-3.5 h-3.5 text-[#710912] shrink-0" />
                  <span>{activePopupEvent.speaker}</span>
                </div>
                {activePopupEvent.description && (
                  <p className="pt-2 border-t border-[#FAF7F2] text-xs text-[#544942] leading-relaxed">
                    {activePopupEvent.description}
                  </p>
                )}
              </div>

              {!readOnly && (
                <div className="flex items-center gap-2 pt-2 border-t border-[#FAF7F2]">
                  <button
                    type="button"
                    onClick={() => {
                      const target = activePopupEvent;
                      setActivePopupEvent(null);
                      onEditEvent(target);
                    }}
                    className="flex-1 py-2.5 bg-[#0D0D0D] hover:bg-[#710912] text-white text-xs font-semibold rounded-full flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Agenda</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = activePopupEvent.id;
                      setActivePopupEvent(null);
                      onDeleteEvent(targetId);
                    }}
                    className="px-4 py-2.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-semibold rounded-full flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Database Registered Events List Section */}
      <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#FAF7F2] mb-4">
          <div>
            <h3 className="font-serif font-bold text-base text-[#0D0D0D]">
              Daftar Agenda Bulan {monthLabel} ({eventsInViewMonth.length})
            </h3>
            <p className="text-xs text-[#73655D]">
              Total seluruh agenda terdaftar di database: {events.length} agenda
            </p>
          </div>
          {!readOnly && (
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="text-xs font-bold text-[#710912] hover:underline cursor-pointer"
            >
              + Tambah Agenda
            </button>
          )}
        </div>

        {eventsInViewMonth.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-xs font-semibold text-[#0D0D0D]">
              Tidak ada agenda pada bulan {monthLabel}
            </p>
            <p className="text-[11px] text-[#73655D]">
              Gunakan tombol navigasi bulan atau tambahkan agenda baru untuk bulan ini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#FAF7F2]">
            {eventsInViewMonth.map((e) => (
              <div
                key={e.id}
                className="py-3.5 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md bg-[#EFE5D2] text-[#710912] text-[10px] font-bold border border-[#EFE5D2]">
                      {e.badge || "Agenda Fakultas"}
                    </span>
                    {readOnly ? (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          e.status === "DRAFT"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {e.status === "DRAFT" ? "Draf" : "Terbit"}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(e)}
                        title="Klik untuk ubah status Terbit / Draf"
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                          e.status === "DRAFT"
                            ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                        }`}
                      >
                        {e.status === "DRAFT" ? "Draf" : "Terbit"}
                      </button>
                    )}
                    <span className="text-xs font-semibold text-[#710912]">
                      {e.eventDate} &bull; {e.time}
                    </span>
                    <span className="text-[#9C8F85]">&bull;</span>
                    <span className="text-[11px] text-[#73655D]">{e.location}</span>
                  </div>
                  <h4
                    onClick={() => setActivePopupEvent(e)}
                    className="font-serif font-bold text-xs sm:text-sm text-[#0D0D0D] hover:text-[#710912] cursor-pointer"
                  >
                    {e.title}
                  </h4>
                  <p className="text-xs text-[#73655D] mt-0.5">{e.speaker}</p>
                </div>

                {!readOnly && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditEvent(e)}
                      className="p-2 text-[#544942] hover:text-[#710912] hover:bg-[#FAF7F2] rounded-xl transition-colors cursor-pointer"
                      title="Edit agenda"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(e.id)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      title="Hapus agenda"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
