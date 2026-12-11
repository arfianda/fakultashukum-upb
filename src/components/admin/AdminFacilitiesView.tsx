"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Loader2,
  X,
  ExternalLink,
  MapPin,
  Users,
  ImageOff,
} from "lucide-react";

export interface AdminFacilityItem {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string | null;
  location: string | null;
  capacity: string | null;
  order: number;
  isPublished: boolean;
}

interface AdminFacilitiesViewProps {
  facilities: AdminFacilityItem[];
  setFacilities: React.Dispatch<React.SetStateAction<AdminFacilityItem[]>>;
  showToast: (msg: string) => void;
}

export function AdminFacilitiesView({
  facilities,
  setFacilities,
  showToast,
}: AdminFacilitiesViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminFacilityItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");
  const [order, setOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setImageUrl("");
    setLocation("");
    setCapacity("");
    setOrder(String(facilities.length + 1));
    setIsPublished(true);
    setIsModalOpen(true);
  };

  const openEdit = (item: AdminFacilityItem) => {
    setEditing(item);
    setName(item.name);
    setDescription(item.description);
    setImageUrl(item.imageUrl || "");
    setLocation(item.location || "");
    setCapacity(item.capacity || "");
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
      formData.append("folder", "fasilitas");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (result.success && result.url) {
        setImageUrl(result.url);
        showToast("Foto fasilitas berhasil diunggah.");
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
        ? `/api/facilities/${editing.id}`
        : "/api/facilities";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category: editing?.category || "Umum",
          description,
          imageUrl,
          location: location.trim() || null,
          capacity: capacity.trim() || null,
          order: parseInt(order, 10) || 0,
          isPublished,
        }),
      });
      const result = await res.json();
      if (result.success && result.data) {
        const saved: AdminFacilityItem = result.data;
        if (editing) {
          setFacilities((prev) =>
            prev.map((f) => (f.id === saved.id ? saved : f))
          );
          showToast("Data fasilitas berhasil diperbarui.");
        } else {
          setFacilities((prev) => [...prev, saved]);
          showToast("Fasilitas baru berhasil ditambahkan.");
        }
        setIsModalOpen(false);
      } else {
        showToast(result.error || "Gagal menyimpan data fasilitas.");
      }
    } catch {
      showToast("Terjadi kendala saat menyimpan fasilitas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublish = async (item: AdminFacilityItem) => {
    const next = !item.isPublished;
    try {
      const res = await fetch(`/api/facilities/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: next }),
      });
      const result = await res.json();
      if (result.success) {
        setFacilities((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, isPublished: next } : f))
        );
        showToast(
          next
            ? "Fasilitas diterbitkan ke halaman /fasilitas."
            : "Fasilitas disembunyikan sebagai Draf."
        );
      } else {
        showToast(result.error || "Gagal mengubah status.");
      }
    } catch {
      showToast("Terjadi kendala saat mengubah status.");
    }
  };

  const handleDelete = async (item: AdminFacilityItem) => {
    if (
      !window.confirm(`Hapus permanen fasilitas "${item.name}" dari database?`)
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/facilities/${item.id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.success) {
        setFacilities((prev) => prev.filter((f) => f.id !== item.id));
        showToast("Fasilitas berhasil dihapus.");
      } else {
        showToast(result.error || "Gagal menghapus fasilitas.");
      }
    } catch {
      showToast("Terjadi kendala saat menghapus fasilitas.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-3xl border border-[#E2D9C8] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#710912] mb-1">
            <Building2 className="w-4 h-4" />
            <span>Tur Kampus &amp; Fasilitas Hukum</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0D0D0D]">
            Kelola Fasilitas Kampus ({facilities.length})
          </h2>
          <p className="text-xs text-[#73655D] mt-0.5">
            Data yang berstatus Published langsung tampil di halaman publik{" "}
            <Link
              href="/fasilitas"
              target="_blank"
              className="text-[#710912] font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>/fasilitas</span>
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
          <span>Tambah Fasilitas</span>
        </button>
      </div>

      {/* List / Table */}
      <div className="bg-white rounded-3xl border border-[#E2D9C8] overflow-hidden shadow-xs">
        {facilities.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#73655D]">
            Belum ada data fasilitas. Klik <strong>Tambah Fasilitas</strong>{" "}
            untuk membuat entri baru.
          </div>
        ) : (
          <div className="divide-y divide-[#E2D9C8]/70">
            {facilities.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAF7F2]/60 transition-colors"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="relative w-24 h-16 rounded-xl overflow-hidden border border-[#E2D9C8] bg-[#EAE8E3] shrink-0 flex items-center justify-center">
                    {item.imageUrl?.trim() ? (
                      <Image
                        src={item.imageUrl.trim()}
                        alt={item.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-[#73655D]">
                        <ImageOff className="w-4 h-4 text-[#8C837A]" />
                        <span className="text-[9px] font-medium mt-0.5">Kosong</span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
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
                    {(item.location || item.capacity) && (
                      <div className="flex flex-wrap items-center gap-4 mt-1.5 text-[11px] text-[#73655D]">
                        {item.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#710912]" />
                            {item.location}
                          </span>
                        )}
                        {item.capacity && (
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3 text-[#710912]" />
                            {item.capacity}
                          </span>
                        )}
                      </div>
                    )}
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
                    title={
                      item.isPublished
                        ? "Sembunyikan ke Draft"
                        : "Terbitkan ke website"
                    }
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
                    title="Hapus fasilitas"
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
                  {editing ? "Edit Fasilitas Kampus" : "Tambah Fasilitas Kampus"}
                </h3>
                <p className="text-xs text-[#73655D]">
                  Kelola konten yang tampil di halaman /fasilitas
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
                <div className="relative w-24 h-16 rounded-xl overflow-hidden border border-[#E2D9C8] bg-[#EAE8E3] shrink-0 flex items-center justify-center">
                  {imageUrl.trim() ? (
                    <Image
                      src={imageUrl.trim()}
                      alt="Preview"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-[#73655D]">
                      <ImageOff className="w-4 h-4 text-[#8C837A]" />
                      <span className="text-[9px] font-medium mt-0.5">Kosong</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2">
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
                    {imageUrl.trim() && (
                      <button
                        type="button"
                        onClick={() => setImageUrl("")}
                        className="px-2.5 py-1.5 rounded-full border border-[#E2D9C8] bg-white hover:bg-rose-50 hover:text-rose-700 text-[11px] font-semibold text-[#544942] transition-colors cursor-pointer"
                      >
                        Kosongkan Foto
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Opsional: /uploads/fasilitas/... (kosongkan jika belum ada foto)"
                    className="w-full px-3 py-1.5 bg-white border border-[#E2D9C8] rounded-xl text-[11px] text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Nama Fasilitas *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Laboratorium Moot Court"
                  className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Deskripsi Lengkap *
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan spesifikasi fasilitas, kelengkapan alat, dan fungsinya..."
                  className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                    Lokasi (Opsional)
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Gedung A, Lantai 3"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                    Kapasitas (Opsional)
                  </label>
                  <input
                    type="text"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    placeholder="40 Orang"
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

              <label className="flex items-center gap-2 text-xs font-semibold text-[#0D0D0D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="accent-[#710912]"
                />
                <span>Terbitkan langsung di halaman publik (/fasilitas)</span>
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
                    {editing ? "Simpan Perubahan Fasilitas" : "Simpan Fasilitas"}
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
