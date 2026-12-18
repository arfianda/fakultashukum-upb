"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Landmark,
  Plus,
  CheckCircle2,
  Pencil,
  Trash2,
  UserPlus,
  Upload,
  Loader2,
  ArrowUp,
  ArrowDown,
  X,
  Calendar,
  History,
  Users,
  User,
} from "lucide-react";
import type { FacultyItem } from "@/data/initialData";
import type {
  LeadershipMemberDTO,
  LeadershipPeriodDTO,
} from "@/lib/leadershipService";

interface AdminLeadershipViewProps {
  periods: LeadershipPeriodDTO[];
  setPeriods: React.Dispatch<React.SetStateAction<LeadershipPeriodDTO[]>>;
  faculty: FacultyItem[];
  onShowToast: (msg: string) => void;
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export function AdminLeadershipView({
  periods,
  setPeriods,
  faculty,
  onShowToast,
}: AdminLeadershipViewProps) {
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>(
    () => periods.find((p) => p.isCurrent)?.id || periods[0]?.id || ""
  );

  // Period Modal State
  const [periodModalOpen, setPeriodModalOpen] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<LeadershipPeriodDTO | null>(null);
  const [periodLabel, setPeriodLabel] = useState("");
  const [periodStartDate, setPeriodStartDate] = useState("");
  const [periodEndDate, setPeriodEndDate] = useState("");
  const [periodDescription, setPeriodDescription] = useState("");
  const [periodIsCurrent, setPeriodIsCurrent] = useState(false);
  const [periodOrder, setPeriodOrder] = useState("1");
  const [isSavingPeriod, setIsSavingPeriod] = useState(false);

  // Member Modal State
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<LeadershipMemberDTO | null>(null);
  const [memberMode, setMemberMode] = useState<"faculty" | "manual">("faculty");
  const [memberFacultyId, setMemberFacultyId] = useState<string>("");
  const [memberCustomName, setMemberCustomName] = useState("");
  const [memberCustomNip, setMemberCustomNip] = useState("");
  const [memberRoleTitle, setMemberRoleTitle] = useState("");
  const [memberDisplayOrder, setMemberDisplayOrder] = useState("1");
  const [memberCustomPhotoUrl, setMemberCustomPhotoUrl] = useState("");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSavingMember, setIsSavingMember] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);

  const selectedPeriod =
    periods.find((p) => p.id === selectedPeriodId) || periods[0] || null;

  const refreshAllPeriods = async (preferId?: string) => {
    const res = await fetch("/api/admin/leadership/periods", { cache: "no-store" });
    const json = await res.json();
    if (json?.success && Array.isArray(json.data)) {
      const list = json.data as LeadershipPeriodDTO[];
      setPeriods(list);
      if (preferId && list.some((p) => p.id === preferId)) {
        setSelectedPeriodId(preferId);
      } else if (!list.some((p) => p.id === selectedPeriodId)) {
        setSelectedPeriodId(list.find((p) => p.isCurrent)?.id || list[0]?.id || "");
      }
    }
  };

  const openCreatePeriodModal = () => {
    setEditingPeriod(null);
    setPeriodLabel("");
    setPeriodStartDate("");
    setPeriodEndDate("");
    setPeriodDescription("");
    setPeriodIsCurrent(false);
    setPeriodOrder(String(periods.length + 1));
    setPeriodModalOpen(true);
  };

  const openEditPeriodModal = (period: LeadershipPeriodDTO) => {
    setEditingPeriod(period);
    setPeriodLabel(period.label);
    setPeriodStartDate(toDateInputValue(period.startDate));
    setPeriodEndDate(toDateInputValue(period.endDate));
    setPeriodDescription(period.description || "");
    setPeriodIsCurrent(period.isCurrent);
    setPeriodOrder(String(period.displayOrder));
    setPeriodModalOpen(true);
  };

  const handleSavePeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!periodLabel.trim()) {
      onShowToast("Label periode wajib diisi.");
      return;
    }

    setIsSavingPeriod(true);
    try {
      const payload = {
        label: periodLabel.trim(),
        startDate: periodStartDate || null,
        endDate: periodEndDate || null,
        description: periodDescription.trim() || null,
        isCurrent: periodIsCurrent,
        displayOrder: Number(periodOrder) || 0,
      };

      const url = editingPeriod
        ? `/api/admin/leadership/periods/${editingPeriod.id}`
        : "/api/admin/leadership/periods";
      const method = editingPeriod ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!json?.success) {
        onShowToast(json?.error || "Gagal menyimpan periode.");
        return;
      }

      await refreshAllPeriods(json.data?.id);
      setPeriodModalOpen(false);
      onShowToast(
        editingPeriod
          ? "Periode kepemimpinan berhasil diperbarui."
          : "Periode kepemimpinan baru berhasil ditambahkan."
      );
    } catch {
      onShowToast("Terjadi kendala saat menyimpan periode.");
    } finally {
      setIsSavingPeriod(false);
    }
  };

  const handleSetCurrentPeriod = async (period: LeadershipPeriodDTO) => {
    setBusyId(period.id);
    try {
      const res = await fetch(`/api/admin/leadership/periods/${period.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCurrent: true }),
      });
      const json = await res.json();
      if (!json?.success) {
        onShowToast(json?.error || "Gagal mengaktifkan periode.");
        return;
      }
      await refreshAllPeriods(period.id);
      onShowToast(`Periode "${period.label}" kini menjadi Periode Aktif.`);
    } catch {
      onShowToast("Terjadi kendala saat mengubah periode aktif.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeletePeriod = async (period: LeadershipPeriodDTO) => {
    if (
      !window.confirm(
        `Hapus periode "${period.label}" beserta seluruh daftar pejabat di dalamnya?`
      )
    ) {
      return;
    }

    setBusyId(period.id);
    try {
      const res = await fetch(`/api/admin/leadership/periods/${period.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!json?.success) {
        onShowToast(json?.error || "Gagal menghapus periode.");
        return;
      }
      await refreshAllPeriods();
      onShowToast(`Periode "${period.label}" berhasil dihapus.`);
    } catch {
      onShowToast("Terjadi kendala saat menghapus periode.");
    } finally {
      setBusyId(null);
    }
  };

  const openCreateMemberModal = () => {
    if (!selectedPeriod) return;
    setEditingMember(null);
    setMemberMode("faculty");
    setMemberFacultyId(faculty[0] ? String(faculty[0].id) : "");
    setMemberCustomName("");
    setMemberCustomNip("");
    setMemberRoleTitle("");
    setMemberDisplayOrder(String(selectedPeriod.members.length + 1));
    setMemberCustomPhotoUrl("");
    setMemberModalOpen(true);
  };

  const openEditMemberModal = (member: LeadershipMemberDTO) => {
    setEditingMember(member);
    setMemberMode(member.facultyId ? "faculty" : "manual");
    setMemberFacultyId(member.facultyId ? String(member.facultyId) : "");
    setMemberCustomName(member.customName || "");
    setMemberCustomNip(member.customNip || "");
    setMemberRoleTitle(member.roleTitle);
    setMemberDisplayOrder(String(member.displayOrder));
    setMemberCustomPhotoUrl(member.customPhotoUrl || "");
    setMemberModalOpen(true);
  };

  const handleUploadMemberPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (json?.success && json?.url) {
        setMemberCustomPhotoUrl(json.url);
        onShowToast("Foto struktural berhasil diunggah.");
      } else {
        onShowToast(json?.error || "Gagal mengunggah foto.");
      }
    } catch {
      onShowToast("Terjadi kendala saat mengunggah foto.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPeriod) return;
    if (!memberRoleTitle.trim()) {
      onShowToast("Jabatan wajib diisi.");
      return;
    }
    if (memberMode === "faculty" && !memberFacultyId) {
      onShowToast("Pilih dosen dari Dewan Dosen.");
      return;
    }
    if (memberMode === "manual" && !memberCustomName.trim()) {
      onShowToast("Nama pejabat wajib diisi.");
      return;
    }

    setIsSavingMember(true);
    try {
      const payload = {
        periodId: selectedPeriod.id,
        facultyId: memberMode === "faculty" ? Number(memberFacultyId) : null,
        customName: memberMode === "manual" ? memberCustomName.trim() : null,
        customNip:
          memberMode === "manual" ? memberCustomNip.trim() || null : null,
        roleTitle: memberRoleTitle.trim(),
        displayOrder: Math.max(1, Number(memberDisplayOrder) || 1),
        customPhotoUrl: memberCustomPhotoUrl.trim() || null,
      };

      const url = editingMember
        ? `/api/admin/leadership/members/${editingMember.id}`
        : "/api/admin/leadership/members";
      const method = editingMember ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!json?.success) {
        onShowToast(json?.error || "Gagal menyimpan data pejabat.");
        return;
      }

      if (json.data) {
        const updatedPeriod = json.data as LeadershipPeriodDTO;
        setPeriods((prev) =>
          prev.map((p) => (p.id === updatedPeriod.id ? updatedPeriod : p))
        );
      } else {
        await refreshAllPeriods(selectedPeriod.id);
      }

      setMemberModalOpen(false);
      onShowToast(
        editingMember
          ? "Data pejabat struktural berhasil diperbarui."
          : "Pejabat struktural berhasil ditambahkan."
      );
    } catch {
      onShowToast("Terjadi kendala saat menyimpan data pejabat.");
    } finally {
      setIsSavingMember(false);
    }
  };

  const handleDeleteMember = async (member: LeadershipMemberDTO) => {
    if (
      !window.confirm(
        `Hapus "${member.displayName}" (${member.roleTitle}) dari periode ini?`
      )
    ) {
      return;
    }

    setBusyId(member.id);
    try {
      const res = await fetch(`/api/admin/leadership/members/${member.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!json?.success) {
        onShowToast(json?.error || "Gagal menghapus pejabat.");
        return;
      }
      if (json.data) {
        const updatedPeriod = json.data as LeadershipPeriodDTO;
        setPeriods((prev) =>
          prev.map((p) => (p.id === updatedPeriod.id ? updatedPeriod : p))
        );
      } else {
        await refreshAllPeriods(selectedPeriod?.id);
      }
      onShowToast("Pejabat berhasil dihapus dari periode.");
    } catch {
      onShowToast("Terjadi kendala saat menghapus pejabat.");
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveMember = async (
    member: LeadershipMemberDTO,
    direction: "up" | "down"
  ) => {
    if (!selectedPeriod) return;
    const members = [...selectedPeriod.members];
    const index = members.findIndex((m) => m.id === member.id);
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || targetIndex < 0 || targetIndex >= members.length) return;

    const swapTarget = members[targetIndex];
    const currentOrder = member.displayOrder;
    const targetOrder =
      swapTarget.displayOrder === currentOrder
        ? direction === "up"
          ? currentOrder - 1
          : currentOrder + 1
        : swapTarget.displayOrder;

    setBusyId(member.id);
    try {
      await fetch(`/api/admin/leadership/members/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: targetOrder }),
      });
      const res = await fetch(`/api/admin/leadership/members/${swapTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: currentOrder }),
      });
      const json = await res.json();
      if (json?.success && json.data) {
        const updatedPeriod = json.data as LeadershipPeriodDTO;
        setPeriods((prev) =>
          prev.map((p) => (p.id === updatedPeriod.id ? updatedPeriod : p))
        );
      } else {
        await refreshAllPeriods(selectedPeriod.id);
      }
    } catch {
      onShowToast("Gagal mengubah urutan pejabat.");
    } finally {
      setBusyId(null);
    }
  };

  const selectedFacultyObj = faculty.find(
    (f) => String(f.id) === memberFacultyId
  );
  const previewPhotoUrl =
    memberCustomPhotoUrl.trim() ||
    (memberMode === "faculty" ? selectedFacultyObj?.profileImage?.trim() : "") ||
    "";

  return (
    <div className="space-y-6">
      {/* Top Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#73655D] mb-1">
            <History className="w-4 h-4 text-[#890C25]" />
            <span>Total Periode</span>
          </div>
          <p className="font-serif text-2xl font-bold text-[#181A18]">
            {periods.length}
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#73655D] mb-1">
            <Landmark className="w-4 h-4 text-emerald-700" />
            <span>Periode Aktif</span>
          </div>
          <p className="font-serif text-lg font-bold text-[#181A18] truncate">
            {periods.find((p) => p.isCurrent)?.label || "Belum diatur"}
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#73655D] mb-1">
            <Users className="w-4 h-4 text-[#C28D39]" />
            <span>Pejabat di Periode Terpilih</span>
          </div>
          <p className="font-serif text-2xl font-bold text-[#181A18]">
            {selectedPeriod?.members.length ?? 0}
          </p>
        </div>
      </div>

      {/* Main Split Layout: Period List + Members Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Manajemen Periode */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#FAF7F2]">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#181A18]">
                Periode Kepemimpinan
              </h2>
              <p className="text-xs text-[#73655D]">
                Pilih periode untuk mengelola jajaran pejabatnya.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreatePeriodModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Periode Baru</span>
            </button>
          </div>

          <div className="space-y-3">
            {periods.map((period) => {
              const isSelected = selectedPeriod?.id === period.id;
              return (
                <div
                  key={period.id}
                  onClick={() => setSelectedPeriodId(period.id)}
                  className={`rounded-2xl border p-4 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#890C25] bg-[#FAF7F2]/80 shadow-xs"
                      : "border-[#E2D9C8] hover:border-[#890C25]/40 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-serif text-base font-bold text-[#181A18]">
                          {period.label}
                        </span>
                        {period.isCurrent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
                            <CheckCircle2 className="w-3 h-3" />
                            Periode Aktif
                          </span>
                        )}
                      </div>
                      {period.description && (
                        <p className="text-xs text-[#544942] line-clamp-2">
                          {period.description}
                        </p>
                      )}
                      <p className="text-[11px] text-[#73655D] mt-1.5">
                        {period.members.length} pejabat terdaftar
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-[#E2D9C8]/70"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {!period.isCurrent && (
                      <button
                        type="button"
                        disabled={busyId === period.id}
                        onClick={() => handleSetCurrentPeriod(period)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Jadikan Aktif</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditPeriodModal(period)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#EFE5D2] text-[#544942] text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === period.id}
                      onClick={() => handleDeletePeriod(period)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {periods.length === 0 && (
              <div className="p-6 text-center text-xs text-[#73655D] border border-dashed border-[#E2D9C8] rounded-2xl">
                Belum ada periode kepemimpinan. Klik &ldquo;Tambah Periode Baru&rdquo; untuk memulai.
              </div>
            )}
          </div>
        </div>

        {/* Right: Manajemen Pejabat per Periode */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5 sm:p-6 space-y-4">
          {selectedPeriod ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#FAF7F2]">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif text-lg font-bold text-[#181A18]">
                      Pejabat: {selectedPeriod.label}
                    </h2>
                    {selectedPeriod.isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        Aktif
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#73655D]">
                    Urutan tampil menentukan posisi kartu pada homepage &amp; halaman sejarah.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openCreateMemberModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Tambah Pejabat</span>
                </button>
              </div>

              <div className="space-y-3">
                {selectedPeriod.members.map((member, index) => (
                  <div
                    key={member.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-[#E2D9C8] bg-[#FAF7F2]/40 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative w-14 h-18 rounded-xl overflow-hidden border border-[#E2D9C8] bg-[#FAF7F2] shrink-0 flex items-center justify-center">
                        {member.displayPhotoUrl ? (
                          <Image
                            src={member.displayPhotoUrl}
                            alt={member.displayName}
                            fill
                            sizes="56px"
                            className="object-cover object-top"
                          />
                        ) : (
                          <User className="w-5 h-5 text-[#9C8F85]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#EFE5D2] text-[#890C25] text-[10px] font-bold">
                            Urutan #{member.displayOrder}
                          </span>
                          <span className="text-[10px] font-semibold text-[#73655D]">
                            {member.facultyId ? "Dewan Dosen" : "Input Manual"}
                          </span>
                        </div>
                        <h3 className="font-serif text-base font-bold text-[#181A18] truncate">
                          {member.displayName}
                        </h3>
                        <p className="text-xs font-medium text-[#544942]">
                          {member.roleTitle}
                        </p>
                        {member.displayNip && (
                          <p className="text-[11px] text-[#73655D] mt-0.5">
                            NIP. {member.displayNip}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        disabled={index === 0 || busyId === member.id}
                        onClick={() => handleMoveMember(member, "up")}
                        title="Naikkan urutan"
                        className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#FAF7F2] text-[#544942] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={
                          index === selectedPeriod.members.length - 1 ||
                          busyId === member.id
                        }
                        onClick={() => handleMoveMember(member, "down")}
                        title="Turunkan urutan"
                        className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#FAF7F2] text-[#544942] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditMemberModal(member)}
                        title="Edit Pejabat"
                        className="p-2 rounded-xl border border-[#E2D9C8] bg-white hover:bg-[#EFE5D2] text-[#544942] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === member.id}
                        onClick={() => handleDeleteMember(member)}
                        title="Hapus Pejabat"
                        className="p-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {selectedPeriod.members.length === 0 && (
                  <div className="p-8 text-center text-xs text-[#73655D] border border-dashed border-[#E2D9C8] rounded-2xl">
                    Belum ada pejabat di periode ini. Klik &ldquo;Tambah Pejabat&rdquo; untuk menambahkan Dekan, Wakil Dekan, atau Kaprodi.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-sm text-[#73655D]">
              Pilih atau buat periode kepemimpinan terlebih dahulu.
            </div>
          )}
        </div>
      </div>

      {/* Modal Tambah / Edit Periode */}
      {periodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#FAF7F2]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#890C25]" />
                <h3 className="font-serif text-lg font-bold text-[#181A18]">
                  {editingPeriod ? "Edit Periode Kepemimpinan" : "Tambah Periode Baru"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPeriodModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#FAF7F2] text-[#73655D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePeriod} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                  Label Periode <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={periodLabel}
                  onChange={(e) => setPeriodLabel(e.target.value)}
                  placeholder="Contoh: Januari 2026 – Sekarang"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                    Tanggal Mulai (Opsional)
                  </label>
                  <input
                    type="date"
                    value={periodStartDate}
                    onChange={(e) => setPeriodStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                    Tanggal Selesai (Opsional)
                  </label>
                  <input
                    type="date"
                    value={periodEndDate}
                    onChange={(e) => setPeriodEndDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                  Catatan Singkat (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={periodDescription}
                  onChange={(e) => setPeriodDescription(e.target.value)}
                  placeholder="Deskripsi singkat tentang periode kepemimpinan ini..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={periodIsCurrent}
                    onChange={(e) => setPeriodIsCurrent(e.target.checked)}
                    className="w-4 h-4 accent-[#890C25] rounded"
                  />
                  <span className="text-xs font-semibold text-[#181A18]">
                    Jadikan Periode Aktif
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-[#73655D]">
                    Urutan:
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={periodOrder}
                    onChange={(e) => setPeriodOrder(e.target.value)}
                    className="w-20 px-2.5 py-1.5 rounded-xl border border-[#E2D9C8] text-sm text-center"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setPeriodModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2D9C8] text-xs font-semibold text-[#544942] hover:bg-[#FAF7F2] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingPeriod}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isSavingPeriod && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingPeriod ? "Simpan Perubahan" : "Simpan Periode"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Pejabat */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#FAF7F2] sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#890C25]" />
                <h3 className="font-serif text-lg font-bold text-[#181A18]">
                  {editingMember ? "Edit Pejabat Struktural" : "Tambah Pejabat Struktural"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-[#FAF7F2] text-[#73655D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="p-6 space-y-4">
              {/* Mode Toggle */}
              <div>
                <label className="block text-xs font-semibold text-[#181A18] mb-2">
                  Sumber Data Pejabat
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8]">
                  <button
                    type="button"
                    onClick={() => setMemberMode("faculty")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      memberMode === "faculty"
                        ? "bg-[#890C25] text-white shadow-xs"
                        : "text-[#544942] hover:text-[#181A18]"
                    }`}
                  >
                    Pilih dari Dewan Dosen
                  </button>
                  <button
                    type="button"
                    onClick={() => setMemberMode("manual")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      memberMode === "manual"
                        ? "bg-[#890C25] text-white shadow-xs"
                        : "text-[#544942] hover:text-[#181A18]"
                    }`}
                  >
                    Input Manual
                  </button>
                </div>
              </div>

              {memberMode === "faculty" ? (
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                    Pilih Dosen / Struktural <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={memberFacultyId}
                    onChange={(e) => setMemberFacultyId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                  >
                    <option value="">-- Pilih Dosen --</option>
                    {faculty.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nip ? `${f.name} (${f.nip})` : f.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                      Nama Lengkap &amp; Gelar <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={memberCustomName}
                      onChange={(e) => setMemberCustomName(e.target.value)}
                      placeholder="Nama mantan pimpinan..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                      NIP / NIDN (Opsional)
                    </label>
                    <input
                      type="text"
                      value={memberCustomNip}
                      onChange={(e) => setMemberCustomNip(e.target.value)}
                      placeholder="Opsional"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                    Jabatan Struktural <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={memberRoleTitle}
                    onChange={(e) => setMemberRoleTitle(e.target.value)}
                    placeholder="Contoh: Dekan Fakultas Hukum"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1.5">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={memberDisplayOrder}
                    onChange={(e) => setMemberDisplayOrder(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D9C8] text-sm focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                  />
                </div>
              </div>

              {/* Photo Upload / URL Override */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#181A18]">
                      Foto Khusus Struktural (Opsional)
                    </p>
                    <p className="text-[11px] text-[#73655D]">
                      Kosongkan untuk memakai foto bawaan dari Dewan Dosen.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C8] hover:border-[#890C25] text-xs font-semibold text-[#890C25] cursor-pointer shrink-0">
                    {isUploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{isUploadingPhoto ? "Mengunggah..." : "Upload Foto"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadMemberPhoto}
                      disabled={isUploadingPhoto}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-16 rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#FAF7F2] shrink-0 flex items-center justify-center">
                    {previewPhotoUrl ? (
                      <Image
                        src={previewPhotoUrl}
                        alt="Preview Foto"
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    ) : (
                      <User className="w-4 h-4 text-[#9C8F85]" />
                    )}
                  </div>
                  <input
                    type="text"
                    value={memberCustomPhotoUrl}
                    onChange={(e) => setMemberCustomPhotoUrl(e.target.value)}
                    placeholder="URL foto override (/uploads/dosen/... atau https://...)"
                    className="w-full px-3 py-2 rounded-xl border border-[#E2D9C8] bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#890C25]/25 focus:border-[#890C25]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setMemberModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2D9C8] text-xs font-semibold text-[#544942] hover:bg-[#FAF7F2] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingMember || isUploadingPhoto}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isSavingMember && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingMember ? "Simpan Perubahan" : "Tambahkan Pejabat"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
