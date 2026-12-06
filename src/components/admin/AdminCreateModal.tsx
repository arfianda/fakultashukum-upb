"use client";

import React, { useState } from "react";
import {
  X,
  FileText,
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { PostItem, EventItem, FacultyItem } from "@/data/initialData";

interface AdminCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "post" | "event" | "faculty";
  editingPost?: PostItem | null;
  editingEvent?: EventItem | null;
  currentUserName?: string;
  onPostCreated: (post: PostItem) => void;
  onPostUpdated?: (post: PostItem) => void;
  onEventCreated: (event: EventItem) => void;
  onEventUpdated?: (event: EventItem) => void;
  onFacultyCreated: (faculty: FacultyItem) => void;
  showToast: (msg: string) => void;
}

export function AdminCreateModal({
  isOpen,
  onClose,
  defaultTab = "post",
  editingPost = null,
  editingEvent = null,
  currentUserName = "Admin FH UPB",
  onPostCreated,
  onPostUpdated,
  onEventCreated,
  onEventUpdated,
  onFacultyCreated,
  showToast,
}: AdminCreateModalProps) {
  const isEditingPost = Boolean(editingPost);
  const isEditingEvent = Boolean(editingEvent);
  const isEditing = isEditingPost || isEditingEvent;

  const [activeTab, setActiveTab] = useState<"post" | "event" | "faculty">(
    editingPost ? "post" : editingEvent ? "event" : defaultTab
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Post form state
  const [postTitle, setPostTitle] = useState(editingPost?.title || "");
  const [postCategory, setPostCategory] = useState(
    editingPost?.category || "Berita Fakultas"
  );
  const [postContent, setPostContent] = useState(editingPost?.content || "");
  const [postCoverImage, setPostCoverImage] = useState(
    editingPost?.coverImage || ""
  );
  const [postStatus, setPostStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">(
    editingPost?.status || "PUBLISHED"
  );

  // Event form state
  const [eventTitle, setEventTitle] = useState(editingEvent?.title || "");
  const [eventDate, setEventDate] = useState(
    () => editingEvent?.isoDate || new Date().toISOString().slice(0, 10)
  );
  const [eventLocation, setEventLocation] = useState(
    editingEvent?.location || "Auditorium Utama Universitas Pelita Bangsa"
  );
  const [eventSpeaker, setEventSpeaker] = useState(editingEvent?.speaker || "");
  const [eventDesc, setEventDesc] = useState(editingEvent?.description || "");
  const [eventStatus, setEventStatus] = useState<"DRAFT" | "PUBLISHED">(
    editingEvent?.status || "PUBLISHED"
  );

  // Faculty form state
  const [facultyName, setFacultyName] = useState("");
  const [facultyTitles, setFacultyTitles] = useState("");
  const [facultyNip, setFacultyNip] = useState("");
  const [facultySpec, setFacultySpec] = useState("");
  const [facultyQuote, setFacultyQuote] = useState("");
  const [facultyCategory, setFacultyCategory] = useState<"STRUKTURAL" | "DOSEN" | "STAF">("DOSEN");

  if (!isOpen) return null;

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editingPost
        ? `/api/admin/posts/${editingPost.id}`
        : "/api/admin/posts";
      const method = editingPost ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: postTitle,
          content: postContent,
          coverImage: postCoverImage.trim() || undefined,
          status: postStatus,
        }),
      });
      const result = await res.json();
      if (result.success) {
        const plain = (result.data.content || postContent)
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        const savedPost: PostItem = {
          id: result.data.id || editingPost?.id || Date.now(),
          title: result.data.title || postTitle,
          slug:
            result.data.slug ||
            editingPost?.slug ||
            postTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          excerpt: plain.length > 160 ? plain.slice(0, 160) + "..." : plain,
          content: result.data.content || postContent,
          category: postCategory,
          author: editingPost?.author || currentUserName,
          authorRole: editingPost?.authorRole || "Administrator Fakultas",
          publishedAt:
            editingPost?.publishedAt ||
            new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
          readTime: `${Math.max(1, Math.ceil(plain.split(" ").length / 180))} menit baca`,
          coverImage: result.data.coverImage || postCoverImage.trim() || "/images/hero-library.jpg",
          status: result.data.status || postStatus,
        };

        if (editingPost && onPostUpdated) {
          onPostUpdated(savedPost);
          showToast("Berita berhasil diperbarui di database.");
        } else {
          onPostCreated(savedPost);
          showToast("Berita baru berhasil disimpan ke database.");
        }
        onClose();
      } else {
        showToast(result.error || "Gagal menyimpan berita.");
      }
    } catch {
      showToast("Terjadi kendala saat menyimpan berita.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editingEvent
        ? `/api/admin/events/${editingEvent.id}`
        : "/api/admin/events";
      const method = editingEvent ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: eventTitle,
          description: eventDesc,
          eventDate: eventDate || new Date().toISOString().slice(0, 10),
          location: eventLocation,
          speaker: eventSpeaker,
          status: eventStatus,
        }),
      });
      const result = await res.json();
      if (result.success) {
        const parsedDate = new Date(result.data.eventDate || eventDate);
        const formattedDate = Number.isNaN(parsedDate.getTime())
          ? eventDate
          : parsedDate.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });

        const savedEvent: EventItem = {
          id: result.data.id || editingEvent?.id || Date.now(),
          title: result.data.title || eventTitle,
          slug:
            result.data.slug ||
            editingEvent?.slug ||
            eventTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          description: result.data.description || eventDesc,
          eventDate: formattedDate,
          isoDate: Number.isNaN(parsedDate.getTime())
            ? eventDate
            : parsedDate.toISOString().slice(0, 10),
          time: editingEvent?.time || "09.00 - 12.00 WIB",
          location: result.data.location || eventLocation,
          speaker: result.data.speaker || eventSpeaker || "Narasumber Pakar Hukum",
          speakerRole: editingEvent?.speakerRole || "Akademisi / Praktisi",
          badge: editingEvent?.badge || "Agenda Fakultas",
          status: result.data.status || eventStatus,
        };

        if (editingEvent && onEventUpdated) {
          onEventUpdated(savedEvent);
          showToast("Agenda acara berhasil diperbarui di database.");
        } else {
          onEventCreated(savedEvent);
          showToast("Agenda acara baru berhasil disimpan ke database.");
        }
        onClose();
      } else {
        showToast(result.error || "Gagal menyimpan agenda.");
      }
    } catch {
      showToast("Terjadi kendala saat menyimpan agenda.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/faculty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: facultyName,
          titles: facultyTitles,
          nip: facultyNip,
          specialization: facultySpec,
          bioQuote: facultyQuote,
          category: facultyCategory,
        }),
      });
      const result = await res.json();
      if (result.success) {
        const mappedCategory =
          facultyCategory === "STRUKTURAL"
            ? "struktural"
            : facultyCategory === "STAF"
              ? "staf"
              : "dosen";
        const newFaculty: FacultyItem = {
          id: result.data.id || Date.now(),
          name: facultyName,
          titles: facultyTitles,
          nip: facultyNip,
          specialization: facultySpec,
          bioQuote: facultyQuote,
          profileImage: "/images/prof-hendra.jpg",
          displayOrder: 99,
          isActive: true,
          category: mappedCategory,
        };
        onFacultyCreated(newFaculty);
        showToast("Data SDM / tenaga pengajar baru berhasil didaftarkan.");
        setFacultyName("");
        setFacultyTitles("");
        setFacultyNip("");
        setFacultySpec("");
        setFacultyQuote("");
        setFacultyCategory("DOSEN");
        onClose();
      } else {
        showToast(result.error || "Gagal mendaftarkan dosen.");
      }
    } catch {
      showToast("Terjadi kendala saat mendaftarkan dosen.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs animate-fadeIn"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-xl bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_20px_50px_rgba(28,27,27,0.2)] p-6 z-10 max-h-[90vh] overflow-y-auto animate-dropdown">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#FAF7F2]">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#0D0D0D]">
              {isEditingPost
                ? "Edit Berita & Publikasi"
                : isEditingEvent
                  ? "Edit Agenda Acara"
                  : "Kelola Berita & Acara Fakultas"}
            </h3>
            <p className="text-xs text-[#73655D]">
              {isEditing
                ? "Perbarui informasi dan sinkronkan langsung ke website"
                : "Publikasikan berita fakultas atau jadwalkan agenda acara"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#FAF7F2] text-[#9C8F85] hover:text-[#0D0D0D] transition-colors"
            title="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection (hidden while editing an existing item) */}
        {!isEditing && (
          <div className="flex items-center gap-2 p-1 bg-[#FAF7F2] rounded-2xl border border-[#E2D9C8] my-5">
            <button
              type="button"
              onClick={() => setActiveTab("post")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all ${activeTab === "post"
                ? "bg-white text-[#710912] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
                }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Naskah Artikel</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("event")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all ${activeTab === "event"
                ? "bg-white text-[#710912] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
                }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Agenda Pakar</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("faculty")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold transition-all ${activeTab === "faculty"
                ? "bg-white text-[#710912] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
                }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Dewan Dosen</span>
            </button>
          </div>
        )}

        {/* Form 1: Article */}
        {activeTab === "post" && (
          <form onSubmit={handleSubmitPost} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Judul Naskah / Publikasi *
              </label>
              <input
                type="text"
                required
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Contoh: Analisis Kepatutan Putusan Peradilan Niaga..."
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Kategori Keilmuan
                </label>
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                >
                  <option>Kajian Yuridis</option>
                  <option>Berita Fakultas</option>
                  <option>Seminar Nasional</option>
                  <option>Diskusi Hukum &amp; Advokasi</option>
                  <option>Warta Kampus</option>
                  <option>Yurisprudensi &amp; Konstitusi</option>
                  <option>Hukum Bisnis &amp; Teknologi</option>
                  <option>Prestasi Mahasiswa</option>
                  <option>Jurnal &amp; Publikasi Ilmiah</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Status Penerbitan
                </label>
                <select
                  value={postStatus}
                  onChange={(e) =>
                    setPostStatus(e.target.value as "DRAFT" | "PUBLISHED" | "ARCHIVED")
                  }
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                >
                  <option value="PUBLISHED">Langsung Terbit (Aktif)</option>
                  <option value="DRAFT">Simpan Sebagai Draf</option>
                  <option value="ARCHIVED">Arsipkan</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Path / URL Gambar Sampul (Opsional)
              </label>
              <input
                type="text"
                value={postCoverImage}
                onChange={(e) => setPostCoverImage(e.target.value)}
                placeholder="/images/berita/seminar-fakultas-hukum.jpg"
                className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Isi Doktrin / Analisis (Sanitasi DOMPurify Aman) *
              </label>
              <textarea
                rows={5}
                required
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder="Tuliskan telaah hukum atau analisis komparatif di sini..."
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none font-mono"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#710912] hover:bg-[#48060B] text-white text-xs font-bold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan Naskah...</span>
                  </>
                ) : (
                  <span>
                    {editingPost
                      ? "Simpan Perubahan Berita"
                      : "Simpan & Tayangkan Berita"}
                  </span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Form 2: Event */}
        {activeTab === "event" && (
          <form onSubmit={handleSubmitEvent} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Nama Agenda / Simposium *
              </label>
              <input
                type="text"
                required
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="Contoh: Kuliah Tamu: Transformasi Regulasi Kecerdasan Buatan..."
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Tanggal Pelaksanaan *
                </label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Ruang / Lokasi
                </label>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Auditorium R. Soepomo / Moot Court"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Narasumber / Pembicara Ahli
                </label>
                <input
                  type="text"
                  value={eventSpeaker}
                  onChange={(e) => setEventSpeaker(e.target.value)}
                  placeholder="Nama lengkap dan gelar pemateri"
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Status Agenda
                </label>
                <select
                  value={eventStatus}
                  onChange={(e) => setEventStatus(e.target.value as "DRAFT" | "PUBLISHED")}
                  className="w-full px-3 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                >
                  <option value="PUBLISHED">Terbit di Website</option>
                  <option value="DRAFT">Simpan Sebagai Draf</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Deskripsi Singkat Agenda
              </label>
              <textarea
                rows={3}
                value={eventDesc}
                onChange={(e) => setEventDesc(e.target.value)}
                placeholder="Pokok bahasan yang akan dikaji dalam forum ilmiah ini..."
                className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#710912] hover:bg-[#48060B] text-white text-xs font-bold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menjadwalkan...</span>
                  </>
                ) : (
                  <span>
                    {editingEvent
                      ? "Simpan Perubahan Agenda"
                      : "Jadwalkan ke Kalender Akademik"}
                  </span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Form 3: Faculty */}
        {activeTab === "faculty" && (
          <form onSubmit={handleSubmitFaculty} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Kategori SDM *
              </label>
              <select
                value={facultyCategory}
                onChange={(e) =>
                  setFacultyCategory(
                    e.target.value as "STRUKTURAL" | "DOSEN" | "STAF"
                  )
                }
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
              >
                <option value="STRUKTURAL">Struktural Hukum (Dekanat &amp; Kaprodi)</option>
                <option value="DOSEN">Dosen Fakultas Hukum</option>
                <option value="STAF">Staf &amp; Admin Fakultas</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Nama Lengkap &amp; Gelar *
              </label>
              <input
                type="text"
                required
                value={facultyName}
                onChange={(e) => setFacultyName(e.target.value)}
                placeholder="Contoh: Prof. Dr. Lorem Ipsum, S.H., LL.M."
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  NIP / NIDN *
                </label>
                <input
                  type="text"
                  required
                  value={facultyNip}
                  onChange={(e) => setFacultyNip(e.target.value)}
                  placeholder="Contoh: 198503142010121003"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Jabatan Fungsional
                </label>
                <input
                  type="text"
                  value={facultyTitles}
                  onChange={(e) => setFacultyTitles(e.target.value)}
                  placeholder="Lektor Kepala / Guru Besar"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Spesialisasi Keilmuan *
              </label>
              <input
                type="text"
                required
                value={facultySpec}
                onChange={(e) => setFacultySpec(e.target.value)}
                placeholder="Contoh: Hukum Acara Pidana, Kriminologi Forensik"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                Kutipan Dedikasi Riset (Bio Quote)
              </label>
              <textarea
                rows={2}
                value={facultyQuote}
                onChange={(e) => setFacultyQuote(e.target.value)}
                placeholder="Amanat filosofis atau dedikasi pengajaran..."
                className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#710912] hover:bg-[#48060B] text-white text-xs font-bold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mendaftarkan...</span>
                  </>
                ) : (
                  <span>Daftarkan ke Dewan Pengajar</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
