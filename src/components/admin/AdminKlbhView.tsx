"use client";

import React, { useState, useEffect } from "react";
import {
  Scale,
  Plus,
  Search,
  X,
  Trash2,
  FileText,
  Calendar,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import { KlbhCaseItem } from "@/data/initialData";

interface AdminKlbhViewProps {
  cases: KlbhCaseItem[];
  onCaseCreated: (item: KlbhCaseItem) => void;
  onCaseUpdated: (item: KlbhCaseItem) => void;
  onCaseDeleted: (id: number) => void;
  showToast: (msg: string) => void;
}

const STAGE_LABELS: Record<KlbhCaseItem["stage"], string> = {
  PENDAFTARAN: "Pendaftaran",
  MEDIASI: "Mediasi",
  LITIGASI: "Litigasi Pengadilan",
  SELESAI: "Selesai",
};

const CATEGORIES = [
  "Hukum Pidana",
  "Hukum Perdata",
  "Sengketa Agraria/Tanah",
  "Ketenagakerjaan",
  "Hukum Keluarga",
  "Administrasi Negara",
] as const;

function formatKlbhResponse(raw: {
  id: number;
  caseNumber: string;
  clientName: string;
  category: string;
  assignedAdvocate: string;
  stage: KlbhCaseItem["stage"];
  urgency: KlbhCaseItem["urgency"];
  chronology: string | null;
  filingDate: string;
}): KlbhCaseItem {
  const dateObj = new Date(raw.filingDate);
  return {
    id: raw.id,
    caseNumber: raw.caseNumber,
    clientName: raw.clientName,
    category: raw.category,
    assignedAdvocate: raw.assignedAdvocate,
    stage: raw.stage,
    urgency: raw.urgency,
    chronology: raw.chronology,
    filingDate: raw.filingDate,
    filingDateFormatted: dateObj.toLocaleDateString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
}

export function AdminKlbhView({
  cases,
  onCaseCreated,
  onCaseUpdated,
  onCaseDeleted,
  showToast,
}: AdminKlbhViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<
    "ALL" | KlbhCaseItem["stage"]
  >("ALL");

  // Create modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [clientName, setClientName] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [assignedAdvocate, setAssignedAdvocate] = useState("");
  const [stage, setStage] = useState<KlbhCaseItem["stage"]>("PENDAFTARAN");
  const [urgency, setUrgency] = useState<KlbhCaseItem["urgency"]>("NORMAL");
  const [chronology, setChronology] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Detail drawer/modal state
  const [selectedCase, setSelectedCase] = useState<KlbhCaseItem | null>(null);
  const [editStage, setEditStage] =
    useState<KlbhCaseItem["stage"]>("PENDAFTARAN");
  const [editAdvocate, setEditAdvocate] = useState("");
  const [editUrgency, setEditUrgency] =
    useState<KlbhCaseItem["urgency"]>("NORMAL");
  const [editChronology, setEditChronology] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!isCreateOpen && !selectedCase) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCreateOpen(false);
        setSelectedCase(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCreateOpen, selectedCase]);

  const activeCasesCount = cases.filter((c) => c.stage !== "SELESAI").length;

  const filteredCases = cases.filter((c) => {
    const matchesStage = stageFilter === "ALL" || c.stage === stageFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      c.clientName.toLowerCase().includes(q) ||
      c.caseNumber.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.assignedAdvocate.toLowerCase().includes(q);
    return matchesStage && matchesQuery;
  });

  const resetCreateForm = () => {
    setCaseNumber("");
    setClientName("");
    setCategory(CATEGORIES[0]);
    setAssignedAdvocate("");
    setStage("PENDAFTARAN");
    setUrgency("NORMAL");
    setChronology("");
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !assignedAdvocate.trim()) {
      showToast("Nama pemohon dan advokat pembimbing wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/klbh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseNumber: caseNumber.trim() || undefined,
          clientName: clientName.trim(),
          category,
          assignedAdvocate: assignedAdvocate.trim(),
          stage,
          urgency,
          chronology: chronology.trim() || null,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        onCaseCreated(formatKlbhResponse(json.data));
        showToast("Perkara KLBH baru berhasil dicatat.");
        resetCreateForm();
        setIsCreateOpen(false);
      } else {
        showToast(json.error || "Gagal mencatat perkara KLBH.");
      }
    } catch {
      showToast("Terjadi kendala saat menyimpan perkara KLBH.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDetailModal = (item: KlbhCaseItem) => {
    setSelectedCase(item);
    setEditStage(item.stage);
    setEditAdvocate(item.assignedAdvocate);
    setEditUrgency(item.urgency);
    setEditChronology(item.chronology || "");
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/klbh/${selectedCase.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: editStage,
          assignedAdvocate: editAdvocate.trim(),
          urgency: editUrgency,
          chronology: editChronology.trim() || null,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        const updated = formatKlbhResponse(json.data);
        onCaseUpdated(updated);
        setSelectedCase(null);
        showToast("Berkas perkara KLBH berhasil diperbarui.");
      } else {
        showToast(json.error || "Gagal memperbarui berkas perkara.");
      }
    } catch {
      showToast("Terjadi kendala saat memperbarui berkas perkara.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/klbh/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        onCaseDeleted(id);
        setSelectedCase(null);
        showToast("Perkara KLBH berhasil dihapus dari database.");
      } else {
        showToast(json.error || "Gagal menghapus perkara.");
      }
    } catch {
      showToast("Terjadi kendala saat menghapus perkara.");
    }
  };

  const getStageBadgeClass = (st: KlbhCaseItem["stage"]) => {
    switch (st) {
      case "PENDAFTARAN":
        return "bg-amber-50 text-amber-800 border border-amber-200";
      case "MEDIASI":
        return "bg-blue-50 text-blue-700 border border-blue-200";
      case "LITIGASI":
        return "bg-rose-50 text-rose-700 border border-rose-200";
      case "SELESAI":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-[#E2D9C8] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold text-[#710912] uppercase tracking-wider mb-1">
            <Scale className="w-4 h-4" />
            <span>Klinik Bantuan Hukum (KLBH FH UPB)</span>
          </div>
          <h2 className="font-serif text-xl font-bold text-[#0D0D0D]">
            Pelayanan Advokasi Pro Bono &amp; Pengabdian Masyarakat
          </h2>
          <p className="text-xs text-[#5C5854] mt-1">
            Pantau penanganan kasus bantuan hukum masyarakat bersama tim advokat dosen dan mahasiswa.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-center px-4 py-2 rounded-md bg-[#FAF7F2] border border-[#E2D9C8]">
            <div className="font-serif text-2xl font-bold text-[#710912]">
              {activeCasesCount}
            </div>
            <div className="text-[10px] text-[#5C5854] font-semibold">
              Kasus Aktif
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Perkara</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-[#E2D9C8] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#73655D]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor perkara, pemohon..."
                className="pl-8 pr-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-md text-xs text-[#0D0D0D] focus:border-[#710912] focus:bg-white w-56 sm:w-64"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#FAF7F2] rounded-md border border-[#E2D9C8] overflow-x-auto">
              {(
                ["ALL", "PENDAFTARAN", "MEDIASI", "LITIGASI", "SELESAI"] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStageFilter(st)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    stageFilter === st
                      ? "bg-white text-[#0D0D0D] border border-[#E2D9C8]"
                      : "text-[#5C5854] hover:text-[#0D0D0D]"
                  }`}
                >
                  {st === "ALL" ? "Semua" : STAGE_LABELS[st]}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-[#5C5854]">
            Menampilkan{" "}
            <span className="font-bold text-[#0D0D0D]">
              {filteredCases.length}
            </span>{" "}
            perkara
          </div>
        </div>

        {filteredCases.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-3 border border-dashed border-[#E2D9C8] rounded-md bg-[#FAF7F2]">
            <div className="w-11 h-11 rounded-md bg-white border border-[#E2D9C8] flex items-center justify-center mx-auto text-[#710912]">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm text-[#0D0D0D]">
                Belum ada perkara konsultasi KLBH
              </h3>
              <p className="text-xs text-[#5C5854] mt-1 max-w-md mx-auto">
                {searchQuery || stageFilter !== "ALL"
                  ? "Tidak ada perkara yang sesuai dengan pencarian atau filter tahapan."
                  : "Catat perkara bantuan hukum pro bono pertama untuk mulai memantau tahapan advokasi."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Catat Perkara</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#FAF7F2] text-[#73655D] font-semibold text-[11px]">
                  <th className="pb-3 pl-2">No. Perkara</th>
                  <th className="pb-3">Pemohon / Klien</th>
                  <th className="pb-3">Klasifikasi</th>
                  <th className="pb-3">Advokat Pembimbing</th>
                  <th className="pb-3">Tahapan Advokasi</th>
                  <th className="pb-3 pr-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF7F2]">
                {filteredCases.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-[#FAF9F6] transition-colors"
                  >
                    <td className="py-3.5 pl-2 font-mono text-[11px] font-medium text-[#710912]">
                      <div>{c.caseNumber}</div>
                      {c.urgency === "TINGGI" && (
                        <span className="inline-block mt-0.5 text-[9px] font-sans font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded-sm">
                          Prioritas Tinggi
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 font-medium text-[#0D0D0D]">
                      <div>{c.clientName}</div>
                      <div className="text-[10px] text-[#73655D]">
                        Masuk {c.filingDateFormatted}
                      </div>
                    </td>
                    <td className="py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFE5D2] text-[#710912] border border-[#EFE5D2] text-[10px] font-bold">
                        {c.category}
                      </span>
                    </td>
                    <td className="py-3.5 text-[#544942]">
                      {c.assignedAdvocate}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStageBadgeClass(
                          c.stage
                        )}`}
                      >
                        {STAGE_LABELS[c.stage]}
                      </span>
                    </td>
                    <td className="py-3.5 pr-2 text-right">
                      <button
                        type="button"
                        onClick={() => openDetailModal(c)}
                        className="px-3 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#710912] text-[#544942] hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Buka Berkas
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsCreateOpen(false);
          }}
        >
          <div className="w-full max-w-lg bg-white rounded-lg border border-[#E2D9C8] shadow-[0_20px_50px_rgba(26,26,26,0.2)] p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#FAF7F2] mb-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#0D0D0D]">
                  Catat Perkara KLBH Baru
                </h3>
                <p className="text-xs text-[#73655D]">
                  Nomor perkara akan dibuat otomatis jika dikosongkan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#FAF7F2] text-[#73655D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#0D0D0D] mb-1">
                    No. Perkara (Opsional)
                  </label>
                  <input
                    type="text"
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    placeholder="Otomatis: BKBH/2026/..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0D0D0D] mb-1">
                    Tingkat Urgensi
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) =>
                      setUrgency(e.target.value as KlbhCaseItem["urgency"])
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="TINGGI">Prioritas Tinggi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0D0D0D] mb-1">
                  Nama Pemohon / Klien *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Contoh: Nama lengkap pemohon"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#0D0D0D] mb-1">
                    Klasifikasi Perkara
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#0D0D0D] mb-1">
                    Tahapan Awal
                  </label>
                  <select
                    value={stage}
                    onChange={(e) =>
                      setStage(e.target.value as KlbhCaseItem["stage"])
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                  >
                    <option value="PENDAFTARAN">Pendaftaran</option>
                    <option value="MEDIASI">Mediasi</option>
                    <option value="LITIGASI">Litigasi Pengadilan</option>
                    <option value="SELESAI">Selesai</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0D0D0D] mb-1">
                  Advokat / Dosen Pembimbing *
                </label>
                <input
                  type="text"
                  required
                  value={assignedAdvocate}
                  onChange={(e) => setAssignedAdvocate(e.target.value)}
                  placeholder="Contoh: Tim Advokat Posbangkum FH UPB"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0D0D0D] mb-1">
                  Kronologi / Catatan Singkat
                </label>
                <textarea
                  rows={3}
                  value={chronology}
                  onChange={(e) => setChronology(e.target.value)}
                  placeholder="Ringkasan duduk perkara dan kebutuhan pendampingan..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-full bg-[#FAF7F2] hover:bg-[#EFE5D2] text-[#544942] font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-full bg-[#710912] hover:bg-[#48060B] text-white font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Perkara"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCase && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCase(null);
          }}
        >
          <div className="w-full max-w-lg bg-white rounded-lg border border-[#E2D9C8] shadow-[0_20px_50px_rgba(26,26,26,0.2)] p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-[#FAF7F2] mb-4 gap-3">
              <div>
                <span className="font-mono text-[11px] font-bold text-[#710912]">
                  {selectedCase.caseNumber}
                </span>
                <h3 className="font-serif font-bold text-lg text-[#0D0D0D] mt-0.5">
                  {selectedCase.clientName}
                </h3>
                <div className="flex items-center gap-2 text-[11px] text-[#73655D] mt-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Terdaftar {selectedCase.filingDateFormatted}</span>
                  <span>&bull;</span>
                  <span>{selectedCase.category}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                className="p-1.5 rounded-full hover:bg-[#FAF7F2] text-[#73655D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 font-semibold text-[#0D0D0D] mb-1">
                    <FileText className="w-3.5 h-3.5 text-[#710912]" />
                    <span>Tahapan Advokasi</span>
                  </label>
                  <select
                    value={editStage}
                    onChange={(e) =>
                      setEditStage(e.target.value as KlbhCaseItem["stage"])
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                  >
                    <option value="PENDAFTARAN">Pendaftaran</option>
                    <option value="MEDIASI">Mediasi</option>
                    <option value="LITIGASI">Litigasi Pengadilan</option>
                    <option value="SELESAI">Selesai</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 font-semibold text-[#0D0D0D] mb-1">
                    <AlertCircle className="w-3.5 h-3.5 text-[#710912]" />
                    <span>Tingkat Urgensi</span>
                  </label>
                  <select
                    value={editUrgency}
                    onChange={(e) =>
                      setEditUrgency(e.target.value as KlbhCaseItem["urgency"])
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="TINGGI">Prioritas Tinggi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 font-semibold text-[#0D0D0D] mb-1">
                  <UserCheck className="w-3.5 h-3.5 text-[#710912]" />
                  <span>Advokat / Dosen Pembimbing</span>
                </label>
                <input
                  type="text"
                  required
                  value={editAdvocate}
                  onChange={(e) => setEditAdvocate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0D0D0D] mb-1">
                  Kronologi &amp; Catatan Perkembangan
                </label>
                <textarea
                  rows={4}
                  value={editChronology}
                  onChange={(e) => setEditChronology(e.target.value)}
                  placeholder="Tambahkan catatan perkembangan perkara..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:border-[#710912] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedCase.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCase(null)}
                    className="px-4 py-2 rounded-full bg-[#FAF7F2] hover:bg-[#EFE5D2] text-[#544942] font-semibold cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-5 py-2 rounded-full bg-[#0D0D0D] hover:bg-[#710912] text-white font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {isUpdating ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
