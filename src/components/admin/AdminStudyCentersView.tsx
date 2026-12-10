"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Loader2,
  X,
  ExternalLink,
  UserCheck,
} from "lucide-react";

export interface AdminStudyCenterItem {
  id: string;
  name: string;
  type: string;
  description: string;
  imageUrl: string;
  focusAreas: string;
  coordinator: string | null;
  ctaLabel: string | null;
  ctaLink: string | null;
  order: number;
  isPublished: boolean;
}

interface AdminStudyCentersViewProps {
  studyCenters: AdminStudyCenterItem[];
  setStudyCenters: React.Dispatch<React.SetStateAction<AdminStudyCenterItem[]>>;
  showToast: (msg: string) => void;
}

export function AdminStudyCentersView({
  studyCenters,
  setStudyCenters,
  showToast,
}: AdminStudyCentersViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminStudyCenterItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<"KLINIK" | "PUSAT_STUDI">("PUSAT_STUDI");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/feature-centers-legal.jpg");
  const [focusAreas, setFocusAreas] = useState("");
  const [coordinator, setCoordinator] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaLink, setCtaLink] = useState("");
  const [order, setOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setType("PUSAT_STUDI");
    setDescription("");
    setImageUrl("/images/feature-centers-legal.jpg");
    setFocusAreas("");
    setCoordinator("");
    setCtaLabel("");
    setCtaLink("");
    setOrder(String(studyCenters.length + 1));
    setIsPublished(true);
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminStudyCenterItem) => {
    setEditing(item);
    setName(item.name);
    setType(item.type === "KLINIK" ? "KLINIK" : "PUSAT_STUDI");
    setDescription(item.description);
    setImageUrl(item.imageUrl);
    setFocusAreas(item.focusAreas);
    setCoordinator(item.coordinator || "");
    setCtaLabel(item.ctaLabel || "");
    setCtaLink(item.ctaLink || "");
    setOrder(String(item.order));
    setIsPublished(item.isPublished);
    setIsModalOpen(true);
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "pusat-studi");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (result.success && result.url) {
        setImageUrl(result.url);
        showToast("Foto pusat studi berhasil diunggah.");
      } else {
        showToast(result.error || "Gagal mengunggah foto.");
      }
    } catch {
      showToast("Terjadi kendala saat mengunggah foto.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editing
        ? `/api/study-centers/${editing.id}`
        : "/api/study-centers";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          type,
          description,
          imageUrl,
          focusAreas,
          coordinator: coordinator.trim() || null,
          ctaLabel: ctaLabel.trim() || null,
          ctaLink: ctaLink.trim() || null,
          order: parseInt(order, 10) || 0,
          isPublished,
        }),
      });
      const result = await res.json();
      if (result.success && result.data) {
        const saved: AdminStudyCenterItem = result.data;
        if (editing) {
          setStudyCenters((prev) =>
            prev.map((c) => (c.id === saved.id ? saved : c))
          );
          showToast("Data pusat studi berhasil diperbarui.");
        } else {
          setStudyCenters((prev) => [...prev, saved]);
          showToast("Pusat studi baru berhasil ditambahkan.");
        }
        setIsModalOpen(false);
      } else {
        showToast(result.error || "Gagal menyimpan data.");
      }
    } catch {
      showToast("Terjadi kendala saat menyimpan data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublish = async (item: AdminStudyCenterItem) => {
    const next = !item.isPublished;
    try {
      const res = await fetch(`/api/study-centers/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: next }),
      });
      const result = await res.json();
      if (result.success) {
        setStudyCenters((prev) =>
          prev.map((c) => (c.id === item.id ? { ...c, isPublished: next } : c))
        );
        showToast(
          next
            ? "Pusat studi diterbitkan ke halaman /pusat-studi."
            : "Pusat studi disembunyikan sebagai Draft."
        );
      } else {
        showToast(result.error || "Gagal mengubah status.");
      }
    } catch {
      showToast("Terjadi kendala saat mengubah status.");
    }
  };

  const handleDelete = async (item: AdminStudyCenterItem) => {
    if (!window.confirm(`Hapus permanen "${item.name}" dari database?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/study-centers/${item.id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.success) {
        setStudyCenters((prev) => prev.filter((c) => c.id !== item.id));
        showToast("Pusat studi berhasil dihapus.");
      } else {
        showToast(result.error || "Gagal menghapus data.");
      }
    } catch {
      showToast("Terjadi kendala saat menghapus data.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-3xl border border-[#E2D9C8] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#710912] mb-1">
            <BookOpen className="w-4 h-4" />
            <span>Riset &amp; Pengabdian Masyarakat</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0D0D0D]">
            Kelola Pusat Studi &amp; Klinik ({studyCenters.length})
          </h2>
          <p className="text-xs text-[#73655D] mt-0.5">
            Data yang berstatus Published langsung tampil di halaman publik{" "}
            <Link
              href="/pusat-studi"
              target="_blank"
              className="text-[#710912] font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>/pusat-studi</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pusat Studi / Klinik</span>
        </button>
      </div>

      {/* List */}
      <div className="bg-white rounded-3xl border border-[#E2D9C8] overflow-hidden shadow-xs">
        {studyCenters.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#73655D]">
            Belum ada data pusat studi atau klinik hukum.
          </div>
        ) : (
          <div className="divide-y divide-[#E2D9C8]/70">
            {studyCenters.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAF7F2]/60 transition-colors"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="relative w-24 h-16 rounded-xl overflow-hidden border border-[#E2D9C8] bg-[#FAF7F2] shrink-0">
                    <Image
                      src={item.imageUrl || "/images/feature-centers-legal.jpg"}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          item.type === "KLINIK"
                            ? "bg-[#710912] text-white"
                            : "bg-[#EFE5D2] text-[#710912]"
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="text-[11px] font-mono text-[#73655D]">
                        Urutan #{item.order}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.isPublished
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-sm sm:text-base text-[#0D0D0D]">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#544942] line-clamp-2 mt-0.5">
                      {item.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-[#73655D]">
                      {item.coordinator && (
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-[#710912]" />
                          {item.coordinator}
                        </span>
                      )}
                      {item.focusAreas && (
                        <span className="truncate max-w-md">
                          Fokus: {item.focusAreas}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(item)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      item.isPublished
                        ? "bg-[#FAF7F2] text-[#544942] border border-[#E2D9C8] hover:border-[#710912]"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    {item.isPublished ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Draft</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EFE5D2] hover:bg-[#E5D3B3] text-[#710912] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-2 rounded-full text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Hapus data"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xl bg-white rounded-3xl border border-[#E2D9C8] shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#FAF7F2] mb-5">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#0D0D0D]">
                  {editing
                    ? "Edit Pusat Studi / Klinik"
                    : "Tambah Pusat Studi / Klinik"}
                </h3>
                <p className="text-xs text-[#73655D]">
                  Kelola konten yang tampil di halaman /pusat-studi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#FAF7F2] text-[#9C8F85]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Photo Upload + Preview */}
              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] flex items-center gap-4">
                <div className="relative w-24 h-16 rounded-xl overflow-hidden border border-[#E2D9C8] bg-white shrink-0">
                  <Image
                    src={imageUrl || "/images/feature-centers-legal.jpg"}
                    alt="Preview"
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-[11px] font-semibold cursor-pointer">
                    {isUploading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Mengunggah...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Foto</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadPhoto}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="/images/... atau /uploads/pusat-studi/..."
                    className="w-full px-3 py-1.5 bg-white border border-[#E2D9C8] rounded-xl text-[11px] text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                    Nama Lembaga / Pusat Studi *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Pusat Studi Hukum Bisnis & Industri"
                    className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                    Tipe *
                  </label>
                  <select
                    value={type}
                    onChange={(e) =>
                      setType(e.target.value as "KLINIK" | "PUSAT_STUDI")
                    }
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  >
                    <option value="PUSAT_STUDI">PUSAT_STUDI</option>
                    <option value="KLINIK">KLINIK</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Deskripsi *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan peran, layanan pro-bono, atau fokus riset..."
                  className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Fokus Kajian / Layanan (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={focusAreas}
                  onChange={(e) => setFocusAreas(e.target.value)}
                  placeholder="Ketenagakerjaan, Investasi, Kontrak Manufaktur"
                  className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                    Koordinator / Ketua (Opsional)
                  </label>
                  <input
                    type="text"
                    value={coordinator}
                    onChange={(e) => setCoordinator(e.target.value)}
                    placeholder="Nama dosen koordinator"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                    Label Tombol CTA (Opsional)
                  </label>
                  <input
                    type="text"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="Contoh: Ajukan Konsultasi"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                    Tautan CTA (Opsional)
                  </label>
                  <input
                    type="text"
                    value={ctaLink}
                    onChange={(e) => setCtaLink(e.target.value)}
                    placeholder="/pusat-studi/klinik-bantuan-hukum"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#0D0D0D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="accent-[#710912]"
                />
                <span>Terbitkan langsung di halaman publik (/pusat-studi)</span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting || isUploading}
                className="w-full py-3 bg-[#710912] hover:bg-[#48060B] text-white text-xs font-bold rounded-2xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>
                    {editing
                      ? "Simpan Perubahan Pusat Studi"
                      : "Simpan Pusat Studi"}
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
