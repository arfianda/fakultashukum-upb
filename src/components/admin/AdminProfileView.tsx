"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ExternalLink,
  Save,
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Loader2,
  X,
  CheckCircle2,
  Compass,
  History,
  FileText,
  UserPlus,
} from "lucide-react";
import type {
  AboutPageDataDTO,
  FacultyMissionDTO,
  HistoryLeaderItem,
  HistoryMilestoneDTO,
} from "@/lib/profileService";

interface AdminProfileViewProps {
  aboutData: AboutPageDataDTO;
  setAboutData: React.Dispatch<React.SetStateAction<AboutPageDataDTO>>;
  onShowToast: (msg: string) => void;
}

type ProfileSubTab = "header" | "vision" | "history";

export function AdminProfileView({
  aboutData,
  setAboutData,
  onShowToast,
}: AdminProfileViewProps) {
  const [subTab, setSubTab] = useState<ProfileSubTab>("header");

  // Header & Amanat Dekan state
  const [heroEyebrow, setHeroEyebrow] = useState(aboutData.profile.heroEyebrow);
  const [heroTitle, setHeroTitle] = useState(aboutData.profile.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(aboutData.profile.heroSubtitle);
  const [deanMessageTitle, setDeanMessageTitle] = useState(
    aboutData.profile.deanMessageTitle
  );
  const [deanMessageBody, setDeanMessageBody] = useState(
    aboutData.profile.deanMessageBody
  );
  const [deanSignatureName, setDeanSignatureName] = useState(
    aboutData.profile.deanSignatureName
  );
  const [deanSignatureRole, setDeanSignatureRole] = useState(
    aboutData.profile.deanSignatureRole
  );
  const [contactPhone, setContactPhone] = useState(
    aboutData.profile.contactPhone || ""
  );
  const [contactWhatsappUrl, setContactWhatsappUrl] = useState(
    aboutData.profile.contactWhatsappUrl || ""
  );

  // Vision & History header state
  const [visionText, setVisionText] = useState(aboutData.profile.visionText);
  const [historyTitle, setHistoryTitle] = useState(aboutData.profile.historyTitle);
  const [historySubtitle, setHistorySubtitle] = useState(
    aboutData.profile.historySubtitle
  );
  const [historyIntroBox, setHistoryIntroBox] = useState(
    aboutData.profile.historyIntroBox
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Mission Modal state
  const [missionModalOpen, setMissionModalOpen] = useState(false);
  const [editingMission, setEditingMission] = useState<FacultyMissionDTO | null>(
    null
  );
  const [missionCode, setMissionCode] = useState("");
  const [missionTitle, setMissionTitle] = useState("");
  const [missionDesc, setMissionDesc] = useState("");
  const [missionOrder, setMissionOrder] = useState("1");
  const [isSavingMission, setIsSavingMission] = useState(false);

  // Milestone Modal state
  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] =
    useState<HistoryMilestoneDTO | null>(null);
  const [msPeriodLabel, setMsPeriodLabel] = useState("");
  const [msPhaseBadge, setMsPhaseBadge] = useState("");
  const [msTitle, setMsTitle] = useState("");
  const [msDesc, setMsDesc] = useState("");
  const [msIsCurrent, setMsIsCurrent] = useState(false);
  const [msOrder, setMsOrder] = useState("1");
  const [msLeaders, setMsLeaders] = useState<HistoryLeaderItem[]>([
    { role: "Dekan", name: "" },
  ]);
  const [isSavingMilestone, setIsSavingMilestone] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);

  const refreshAllAboutData = async () => {
    const res = await fetch("/api/admin/profile", {
      cache: "no-store",
      credentials: "include",
    });
    const json = await res.json();
    if (json?.success && json.data) {
      setAboutData(json.data as AboutPageDataDTO);
    }
  };

  const handleSaveProfileSection = async (
    payload: Record<string, string | null>,
    successMsg: string
  ) => {
    setIsSavingProfile(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json?.success) {
        onShowToast(json?.error || "Gagal menyimpan perubahan.");
        return;
      }
      await refreshAllAboutData();
      onShowToast(successMsg);
    } catch {
      onShowToast("Terjadi kendala saat menyimpan perubahan.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  // --- Mission Handlers ---
  const openCreateMission = () => {
    setEditingMission(null);
    const nextNum = aboutData.missions.length + 1;
    setMissionCode(`MISI ${String(nextNum).padStart(2, "0")}`);
    setMissionTitle("");
    setMissionDesc("");
    setMissionOrder(String(nextNum));
    setMissionModalOpen(true);
  };

  const openEditMission = (m: FacultyMissionDTO) => {
    setEditingMission(m);
    setMissionCode(m.code);
    setMissionTitle(m.title);
    setMissionDesc(m.description);
    setMissionOrder(String(m.displayOrder));
    setMissionModalOpen(true);
  };

  const handleSaveMission = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingMission(true);
    try {
      const url = editingMission
        ? `/api/admin/missions/${editingMission.id}`
        : "/api/admin/missions";
      const method = editingMission ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: missionCode.trim(),
          title: missionTitle.trim(),
          description: missionDesc.trim(),
          displayOrder: Math.max(1, Number(missionOrder) || 1),
        }),
      });
      const json = await res.json();
      if (!json?.success) {
        onShowToast(json?.error || "Gagal menyimpan misi.");
        return;
      }
      await refreshAllAboutData();
      setMissionModalOpen(false);
      onShowToast(
        editingMission ? "Misi berhasil diperbarui." : "Misi baru ditambahkan."
      );
    } catch {
      onShowToast("Terjadi kendala saat menyimpan misi.");
    } finally {
      setIsSavingMission(false);
    }
  };

  const handleDeleteMission = async (m: FacultyMissionDTO) => {
    if (!window.confirm(`Hapus kartu "${m.code}: ${m.title}"?`)) return;
    setBusyId(m.id);
    try {
      const res = await fetch(`/api/admin/missions/${m.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!json?.success) {
        onShowToast(json?.error || "Gagal menghapus misi.");
        return;
      }
      await refreshAllAboutData();
      onShowToast("Kartu misi berhasil dihapus.");
    } catch {
      onShowToast("Terjadi kendala saat menghapus misi.");
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveMission = async (
    m: FacultyMissionDTO,
    direction: "up" | "down"
  ) => {
    const list = [...aboutData.missions];
    const idx = list.findIndex((item) => item.id === m.id);
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return;

    const target = list[targetIdx];
    const orderA = m.displayOrder;
    const orderB =
      target.displayOrder === orderA
        ? direction === "up"
          ? Math.max(1, orderA - 1)
          : orderA + 1
        : target.displayOrder;

    setBusyId(m.id);
    try {
      await fetch(`/api/admin/missions/${m.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: orderB }),
      });
      await fetch(`/api/admin/missions/${target.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: orderA }),
      });
      await refreshAllAboutData();
    } finally {
      setBusyId(null);
    }
  };

  // --- Milestone Handlers ---
  const openCreateMilestone = () => {
    setEditingMilestone(null);
    setMsPeriodLabel("");
    setMsPhaseBadge("");
    setMsTitle("");
    setMsDesc("");
    setMsIsCurrent(false);
    setMsOrder(String(aboutData.milestones.length + 1));
    setMsLeaders([{ role: "Dekan", name: "" }]);
    setMilestoneModalOpen(true);
  };

  const openEditMilestone = (ms: HistoryMilestoneDTO) => {
    setEditingMilestone(ms);
    setMsPeriodLabel(ms.periodLabel);
    setMsPhaseBadge(ms.phaseBadge);
    setMsTitle(ms.title);
    setMsDesc(ms.description);
    setMsIsCurrent(ms.isCurrent);
    setMsOrder(String(ms.displayOrder));
    setMsLeaders(
      ms.leaders.length > 0 ? ms.leaders : [{ role: "Dekan", name: "" }]
    );
    setMilestoneModalOpen(true);
  };

  const handleSaveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingMilestone(true);
    try {
      const cleanedLeaders = msLeaders
        .map((l) => ({ role: l.role.trim(), name: l.name.trim() }))
        .filter((l) => l.role.length > 0 && l.name.length > 0);

      const url = editingMilestone
        ? `/api/admin/history/${editingMilestone.id}`
        : "/api/admin/history";
      const method = editingMilestone ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          periodLabel: msPeriodLabel.trim(),
          phaseBadge: msPhaseBadge.trim(),
          title: msTitle.trim(),
          description: msDesc.trim(),
          leaders: cleanedLeaders,
          isCurrent: msIsCurrent,
          displayOrder: Math.max(1, Number(msOrder) || 1),
        }),
      });
      const json = await res.json();
      if (!json?.success) {
        onShowToast(json?.error || "Gagal menyimpan milestone.");
        return;
      }
      await refreshAllAboutData();
      setMilestoneModalOpen(false);
      onShowToast(
        editingMilestone
          ? "Milestone sejarah berhasil diperbarui."
          : "Milestone sejarah baru ditambahkan."
      );
    } catch {
      onShowToast("Terjadi kendala saat menyimpan milestone.");
    } finally {
      setIsSavingMilestone(false);
    }
  };

  const handleDeleteMilestone = async (ms: HistoryMilestoneDTO) => {
    if (!window.confirm(`Hapus milestone "${ms.periodLabel} — ${ms.title}"?`)) {
      return;
    }
    setBusyId(ms.id);
    try {
      const res = await fetch(`/api/admin/history/${ms.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!json?.success) {
        onShowToast(json?.error || "Gagal menghapus milestone.");
        return;
      }
      await refreshAllAboutData();
      onShowToast("Milestone sejarah berhasil dihapus.");
    } catch {
      onShowToast("Terjadi kendala saat menghapus milestone.");
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveMilestone = async (
    ms: HistoryMilestoneDTO,
    direction: "up" | "down"
  ) => {
    const list = [...aboutData.milestones];
    const idx = list.findIndex((item) => item.id === ms.id);
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return;

    const target = list[targetIdx];
    const orderA = ms.displayOrder;
    const orderB =
      target.displayOrder === orderA
        ? direction === "up"
          ? Math.max(1, orderA - 1)
          : orderA + 1
        : target.displayOrder;

    setBusyId(ms.id);
    try {
      await fetch(`/api/admin/history/${ms.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: orderB }),
      });
      await fetch(`/api/admin/history/${target.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: orderA }),
      });
      await refreshAllAboutData();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Pratinjau Button */}
      <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#890C25] mb-1">
            <BookOpen className="w-4 h-4" />
            <span>KELOLA HALAMAN PUBLIK /TENTANG</span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#181A18]">
            Profil, Amanat Dekan, Visi Misi &amp; Sejarah
          </h1>
          <p className="text-xs text-[#73655D] mt-0.5">
            Setiap perubahan akan langsung tayang pada halaman publik /tentang.
          </p>
        </div>

        <Link
          href="/tentang"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FAF7F2] hover:bg-[#EFE5D2] border border-[#E2D9C8] text-[#890C25] text-xs font-bold transition-colors self-start sm:self-auto shrink-0"
        >
          <span>Lihat Halaman /tentang</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Sub-Tab Navigation */}
      <div className="flex flex-wrap gap-2 bg-white rounded-2xl border border-[#E2D9C8] p-2">
        {[
          { id: "header" as ProfileSubTab, label: "Header & Amanat Dekan", icon: FileText },
          { id: "vision" as ProfileSubTab, label: "Visi & Misi", icon: Compass },
          { id: "history" as ProfileSubTab, label: "Pengantar & Timeline Sejarah", icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-[#890C25] text-white shadow-xs"
                  : "text-[#544942] hover:bg-[#FAF7F2] hover:text-[#181A18]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tab 1: Header & Amanat Dekan */}
      {subTab === "header" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSaveProfileSection(
              {
                heroEyebrow,
                heroTitle,
                heroSubtitle,
                deanMessageTitle,
                deanMessageBody,
                deanSignatureName,
                deanSignatureRole,
                contactPhone: contactPhone || null,
                contactWhatsappUrl: contactWhatsappUrl || null,
              },
              "Header & Amanat Dekan berhasil disimpan."
            );
          }}
          className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                Eyebrow / Kicker Header
              </label>
              <input
                type="text"
                required
                value={heroEyebrow}
                onChange={(e) => setHeroEyebrow(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                Judul Halaman (/tentang)
              </label>
              <input
                type="text"
                required
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
              Subjudul Halaman
            </label>
            <textarea
              rows={2}
              required
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
            />
          </div>

          <hr className="border-[#FAF7F2]" />

          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
              Judul Amanat Dekan
            </label>
            <input
              type="text"
              required
              value={deanMessageTitle}
              onChange={(e) => setDeanMessageTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
              Isi Amanat Dekan (pisahkan paragraf dengan baris kosong)
            </label>
            <textarea
              rows={6}
              required
              value={deanMessageBody}
              onChange={(e) => setDeanMessageBody(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                Nama Penandatangan
              </label>
              <input
                type="text"
                required
                value={deanSignatureName}
                onChange={(e) => setDeanSignatureName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                Jabatan / Keterangan Penandatangan
              </label>
              <input
                type="text"
                required
                value={deanSignatureRole}
                onChange={(e) => setDeanSignatureRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                Telepon Sekretariat Dekanat
              </label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(021) 2851 8181"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                URL WhatsApp PMB
              </label>
              <input
                type="text"
                value={contactWhatsappUrl}
                onChange={(e) => setContactWhatsappUrl(e.target.value)}
                placeholder="https://wa.me/6281290008801"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[#FAF7F2]">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {isSavingProfile ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      )}

      {/* Sub-Tab 2: Visi & Misi */}
      {subTab === "vision" && (
        <div className="space-y-6">
          {/* Visi */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSaveProfileSection(
                { visionText },
                "Visi Fakultas berhasil diperbarui."
              );
            }}
            className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-6 space-y-4"
          >
            <div>
              <h2 className="font-serif text-lg font-bold text-[#181A18]">
                Visi Fakultas Hukum
              </h2>
              <p className="text-xs text-[#73655D]">
                Ditampilkan sebagai pernyataan utama di bagian Visi &amp; Misi.
              </p>
            </div>
            <textarea
              rows={3}
              required
              value={visionText}
              onChange={(e) => setVisionText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {isSavingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Simpan Visi</span>
              </button>
            </div>
          </form>

          {/* Misi */}
          <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#FAF7F2]">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#181A18]">
                  Daftar Kartu Misi ({aboutData.missions.length})
                </h2>
                <p className="text-xs text-[#73655D]">
                  Tambah, edit, hapus, atau ubah urutan kartu misi fakultas.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateMission}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Misi</span>
              </button>
            </div>

            <div className="space-y-3">
              {aboutData.missions.map((m, idx) => (
                <div
                  key={m.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-[#E2D9C8] bg-[#FAF7F2]/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-[#890C25]/10 text-[#890C25] text-[10px] font-bold uppercase">
                        {m.code}
                      </span>
                      <span className="text-[11px] text-[#73655D]">
                        Urutan #{m.displayOrder}
                      </span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-[#181A18]">
                      {m.title}
                    </h3>
                    <p className="text-xs text-[#544942] mt-1">{m.description}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      disabled={idx === 0 || busyId === m.id}
                      onClick={() => handleMoveMission(m, "up")}
                      className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#FAF7F2] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        idx === aboutData.missions.length - 1 || busyId === m.id
                      }
                      onClick={() => handleMoveMission(m, "down")}
                      className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#FAF7F2] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditMission(m)}
                      className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#EFE5D2] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === m.id}
                      onClick={() => handleDeleteMission(m)}
                      className="p-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Pengantar & Timeline Sejarah */}
      {subTab === "history" && (
        <div className="space-y-6">
          {/* Header & Intro Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSaveProfileSection(
                { historyTitle, historySubtitle, historyIntroBox },
                "Pengantar Sejarah berhasil diperbarui."
              );
            }}
            className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-6 space-y-4"
          >
            <div>
              <h2 className="font-serif text-lg font-bold text-[#181A18]">
                Judul &amp; Kotak Pengantar Sejarah
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                  Judul Sejarah
                </label>
                <input
                  type="text"
                  required
                  value={historyTitle}
                  onChange={(e) => setHistoryTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                  Subjudul Sejarah
                </label>
                <input
                  type="text"
                  required
                  value={historySubtitle}
                  onChange={(e) => setHistorySubtitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                Teks Kotak Pengantar (atas timeline)
              </label>
              <textarea
                rows={4}
                required
                value={historyIntroBox}
                onChange={(e) => setHistoryIntroBox(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {isSavingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Simpan Pengantar Sejarah</span>
              </button>
            </div>
          </form>

          {/* Milestones Timeline */}
          <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#FAF7F2]">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#181A18]">
                  Milestone Timeline Sejarah ({aboutData.milestones.length})
                </h2>
                <p className="text-xs text-[#73655D]">
                  Setiap milestone menampilkan badge periode, fase, deskripsi, dan daftar pimpinan.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateMilestone}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Milestone</span>
              </button>
            </div>

            <div className="space-y-3">
              {aboutData.milestones.map((ms, idx) => (
                <div
                  key={ms.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border ${
                    ms.isCurrent
                      ? "border-[#890C25]/50 bg-[#FAF7F2]"
                      : "border-[#E2D9C8] bg-white"
                  }`}
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1E293B] text-white text-[10px] font-bold">
                        {ms.periodLabel}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#C28D39]/50 text-[#890C25] text-[10px] font-bold uppercase">
                        {ms.phaseBadge}
                      </span>
                      {ms.isCurrent && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          Aktif
                        </span>
                      )}
                      <span className="text-[11px] text-[#73655D]">
                        Urutan #{ms.displayOrder}
                      </span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-[#181A18]">
                      {ms.title}
                    </h3>
                    <p className="text-xs text-[#544942] line-clamp-2">
                      {ms.description}
                    </p>
                    {ms.leaders.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ms.leaders.map((l, lIdx) => (
                          <span
                            key={lIdx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E2D9C8] text-[11px]"
                          >
                            <strong className="text-[#890C25]">{l.role}:</strong>
                            <span>{l.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      disabled={idx === 0 || busyId === ms.id}
                      onClick={() => handleMoveMilestone(ms, "up")}
                      className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#FAF7F2] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        idx === aboutData.milestones.length - 1 ||
                        busyId === ms.id
                      }
                      onClick={() => handleMoveMilestone(ms, "down")}
                      className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#FAF7F2] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditMilestone(ms)}
                      className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#EFE5D2] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === ms.id}
                      onClick={() => handleDeleteMilestone(ms)}
                      className="p-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Misi */}
      {missionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#FAF7F2]">
              <h3 className="font-serif text-lg font-bold text-[#181A18]">
                {editingMission ? "Edit Kartu Misi" : "Tambah Kartu Misi"}
              </h3>
              <button
                type="button"
                onClick={() => setMissionModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#FAF7F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMission} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Kode Badge
                  </label>
                  <input
                    type="text"
                    required
                    value={missionCode}
                    onChange={(e) => setMissionCode(e.target.value)}
                    placeholder="MISI 01"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">
                    Judul Misi
                  </label>
                  <input
                    type="text"
                    required
                    value={missionTitle}
                    onChange={(e) => setMissionTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Deskripsi Misi
                </label>
                <textarea
                  rows={3}
                  required
                  value={missionDesc}
                  onChange={(e) => setMissionDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={1}
                  value={missionOrder}
                  onChange={(e) => setMissionOrder(e.target.value)}
                  className="w-28 px-3.5 py-2 rounded-xl border border-[#E2D9C8] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setMissionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2D9C8] text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingMission}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#890C25] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isSavingMission && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Simpan Misi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Milestone + Dynamic Field Builder */}
      {milestoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#FAF7F2] sticky top-0 bg-white z-10">
              <h3 className="font-serif text-lg font-bold text-[#181A18]">
                {editingMilestone
                  ? "Edit Milestone Sejarah"
                  : "Tambah Milestone Sejarah"}
              </h3>
              <button
                type="button"
                onClick={() => setMilestoneModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#FAF7F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMilestone} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Label Periode (kiri atas)
                  </label>
                  <input
                    type="text"
                    required
                    value={msPeriodLabel}
                    onChange={(e) => setMsPeriodLabel(e.target.value)}
                    placeholder="Contoh: 2019 – 2022"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Badge Fase (kanan atas)
                  </label>
                  <input
                    type="text"
                    required
                    value={msPhaseBadge}
                    onChange={(e) => setMsPhaseBadge(e.target.value)}
                    placeholder="Contoh: Fase Perintisan (FEBIS)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Judul Milestone
                </label>
                <input
                  type="text"
                  required
                  value={msTitle}
                  onChange={(e) => setMsTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  required
                  value={msDesc}
                  onChange={(e) => setMsDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm"
                />
              </div>

              {/* Dynamic Field Builder untuk Daftar Pimpinan / Tokoh */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#181A18]">
                      Daftar Pimpinan / Tokoh
                    </p>
                    <p className="text-[11px] text-[#73655D]">
                      Tambahkan jabatan dan nama pimpinan pada fase sejarah ini.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setMsLeaders((prev) => [...prev, { role: "", name: "" }])
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C8] hover:border-[#890C25] text-xs font-semibold text-[#890C25] cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Tambah Baris Pimpinan</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {msLeaders.map((leader, lIdx) => (
                    <div key={lIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={leader.role}
                        onChange={(e) =>
                          setMsLeaders((prev) =>
                            prev.map((item, i) =>
                              i === lIdx
                                ? { ...item, role: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Jabatan (misal: Dekan)"
                        className="w-1/3 px-3 py-2 rounded-xl border border-[#E2D9C8] bg-white text-xs"
                      />
                      <input
                        type="text"
                        value={leader.name}
                        onChange={(e) =>
                          setMsLeaders((prev) =>
                            prev.map((item, i) =>
                              i === lIdx
                                ? { ...item, name: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Nama pimpinan..."
                        className="flex-1 px-3 py-2 rounded-xl border border-[#E2D9C8] bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMsLeaders((prev) =>
                            prev.filter((_, i) => i !== lIdx)
                          )
                        }
                        title="Hapus baris"
                        className="p-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {msLeaders.length === 0 && (
                    <p className="text-[11px] text-[#73655D] italic">
                      Belum ada baris pimpinan. Klik &ldquo;Tambah Baris Pimpinan&rdquo;.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={msIsCurrent}
                    onChange={(e) => setMsIsCurrent(e.target.checked)}
                    className="w-4 h-4 accent-[#890C25] rounded"
                  />
                  <span className="text-xs font-semibold text-[#181A18]">
                    Highlight sebagai Periode Aktif
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-[#73655D]">
                    Urutan:
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={msOrder}
                    onChange={(e) => setMsOrder(e.target.value)}
                    className="w-20 px-2.5 py-1.5 rounded-xl border border-[#E2D9C8] text-sm text-center"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setMilestoneModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2D9C8] text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingMilestone}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#890C25] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isSavingMilestone && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>Simpan Milestone</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
