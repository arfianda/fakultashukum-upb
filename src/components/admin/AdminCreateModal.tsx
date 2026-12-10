"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  FileText,
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Upload,
  ArrowRight,
} from "lucide-react";
import { PostItem, EventItem, FacultyItem } from "@/data/initialData";

interface AdminCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "post" | "event" | "faculty";
  editingPost?: PostItem | null;
  editingEvent?: EventItem | null;
  editingFaculty?: FacultyItem | null;
  currentUserName?: string;
  onPostCreated: (post: PostItem) => void;
  onPostUpdated?: (post: PostItem) => void;
  onEventCreated: (event: EventItem) => void;
  onEventUpdated?: (event: EventItem) => void;
  onFacultyCreated: (faculty: FacultyItem) => void;
  onFacultyUpdated?: (faculty: FacultyItem) => void;
  showToast: (msg: string) => void;
}

export function AdminCreateModal({
  isOpen,
  onClose,
  defaultTab = "post",
  editingPost = null,
  editingEvent = null,
  editingFaculty = null,
  currentUserName = "Admin FH UPB",
  onPostCreated,
  onPostUpdated,
  onEventCreated,
  onEventUpdated,
  onFacultyCreated,
  onFacultyUpdated,
  showToast,
}: AdminCreateModalProps) {
  const isEditingPost = Boolean(editingPost);
  const isEditingEvent = Boolean(editingEvent);
  const isEditingFaculty = Boolean(editingFaculty);
  const isEditing = isEditingPost || isEditingEvent || isEditingFaculty;

  const [activeTab, setActiveTab] = useState<"post" | "event" | "faculty">(
    editingPost
      ? "post"
      : editingEvent
      ? "event"
      : editingFaculty
      ? "faculty"
      : defaultTab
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
  const [facultyName, setFacultyName] = useState(editingFaculty?.name || "");
  const [facultyTitles, setFacultyTitles] = useState(
    editingFaculty?.titles || "Dosen Fakultas Hukum"
  );
  const [facultyNip, setFacultyNip] = useState(editingFaculty?.nip || "");
  const [facultyNidn, setFacultyNidn] = useState(editingFaculty?.nidn || "");
  const [facultyFunctionalRank, setFacultyFunctionalRank] = useState(
    editingFaculty?.functionalRank || ""
  );
  const [facultyEmploymentType, setFacultyEmploymentType] = useState(
    editingFaculty?.employmentType || "DOSEN_TETAP"
  );
  const [facultyAcademicNote, setFacultyAcademicNote] = useState(
    editingFaculty?.academicNote || ""
  );
  const [facultySpec, setFacultySpec] = useState(
    editingFaculty?.specialization || "Dosen Fakultas Hukum Universitas Pelita Bangsa"
  );
  const [facultyQuote, setFacultyQuote] = useState(editingFaculty?.bioQuote || "");
  const [facultyImage, setFacultyImage] = useState(
    editingFaculty?.profileImage || ""
  );
  const [facultyResearchLink, setFacultyResearchLink] = useState(
    editingFaculty?.researchLink || ""
  );
  const [facultyDisplayOrder, setFacultyDisplayOrder] = useState(
    String(editingFaculty?.displayOrder ?? 25)
  );
  const [facultyCategory, setFacultyCategory] = useState<"STRUKTURAL" | "DOSEN" | "STAF">(
    editingFaculty?.category === "struktural"
      ? "STRUKTURAL"
      : editingFaculty?.category === "staf"
      ? "STAF"
      : "DOSEN"
  );
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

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

  const handleUploadFacultyPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      const result = await res.json();
      if (result.success && result.url) {
        setFacultyImage(result.url);
        showToast("Foto berhasil diunggah. Klik Simpan untuk menerapkan.");
      } else {
        showToast(result.error || "Gagal mengunggah foto.");
      }
    } catch {
      showToast("Terjadi kendala saat mengunggah foto.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSubmitFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editingFaculty
        ? `/api/admin/faculty/${editingFaculty.id}`
        : "/api/admin/faculty";
      const method = editingFaculty ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: facultyName,
          titles: facultyTitles,
          nip: facultyNip,
          nidn: facultyNidn.trim() || null,
          functionalRank: facultyFunctionalRank.trim() || null,
          employmentType: facultyEmploymentType || "DOSEN_TETAP",
          academicNote: facultyAcademicNote.trim() || null,
          specialization: facultySpec,
          bioQuote: facultyQuote,
          profileImage: facultyImage.trim() || null,
          researchLink: facultyResearchLink.trim() || null,
          category: facultyCategory,
          displayOrder: parseInt(facultyDisplayOrder, 10) || 0,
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
        const savedFaculty: FacultyItem = {
          id: result.data.id || editingFaculty?.id || Date.now(),
          name: result.data.name ?? facultyName,
          titles: result.data.titles ?? facultyTitles,
          nip: result.data.nip ?? facultyNip,
          nidn: result.data.nidn ?? (facultyNidn.trim() || null),
          functionalRank:
            result.data.functionalRank ?? (facultyFunctionalRank.trim() || null),
          employmentType:
            result.data.employmentType ?? facultyEmploymentType,
          academicNote:
            result.data.academicNote ?? (facultyAcademicNote.trim() || null),
          specialization: result.data.specialization ?? facultySpec,
          bioQuote: result.data.bioQuote ?? facultyQuote,
          profileImage:
            result.data.profileImage || facultyImage.trim() || "",
          researchLink: result.data.researchLink || undefined,
          displayOrder: result.data.displayOrder ?? (parseInt(facultyDisplayOrder, 10) || 0),
          isActive: result.data.isActive ?? editingFaculty?.isActive ?? true,
          category: mappedCategory,
        };

        if (editingFaculty && onFacultyUpdated) {
          onFacultyUpdated(savedFaculty);
          showToast("Data & foto dosen berhasil diperbarui.");
        } else {
          onFacultyCreated(savedFaculty);
          showToast("Data SDM / tenaga pengajar baru berhasil didaftarkan.");
        }
        onClose();
      } else {
        showToast(result.error || "Gagal menyimpan data dosen.");
      }
    } catch {
      showToast("Terjadi kendala saat menyimpan data dosen.");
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
                  : isEditingFaculty
                    ? "Edit Data & Foto Dewan Dosen"
                    : "Kelola Konten & Dewan Dosen"}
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

        {/* Form 1: Article -> Redirect to Full-Page Newsroom Editor */}
        {activeTab === "post" && (
          <div className="py-6 px-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#890C25]/10 text-[#890C25] flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-serif text-base font-bold text-[#181A18]">
                Editor Berita Full-Page (Tiptap)
              </h4>
              <p className="text-xs text-[#544942] max-w-sm mx-auto leading-relaxed">
                Penulisan dan penyuntingan berita kini menggunakan halaman editor penuh agar lebih nyaman untuk menyusun kutipan pasal, gambar sampul, dan tata letak artikel.
              </p>
            </div>
            <Link
              href="/admin/berita/baru"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#890C25] hover:bg-[#6B081B] text-white text-xs font-bold rounded-full shadow-sm transition-colors"
            >
              <span>Buka Editor Berita Baru</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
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
            {/* Photo Upload & Preview */}
            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] flex items-center gap-4">
              <div className="relative w-16 h-20 rounded-xl overflow-hidden border border-[#C28D39]/40 bg-white shrink-0">
                <Image
                  src={facultyImage || "/images/jajaran/dekan-fh.jpg"}
                  alt={facultyName || "Preview Foto"}
                  fill
                  sizes="64px"
                  className="object-cover object-top"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-[11px] font-semibold cursor-pointer transition-colors">
                    {isUploadingPhoto ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Mengunggah...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload / Ganti Foto</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadFacultyPhoto}
                      disabled={isUploadingPhoto}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[10px] text-[#73655D]">
                    JPG/PNG/WEBP (Maks. 5 MB)
                  </span>
                </div>
                <input
                  type="text"
                  value={facultyImage}
                  onChange={(e) => setFacultyImage(e.target.value)}
                  placeholder="/images/dosen/... atau /uploads/dosen/..."
                  className="w-full px-3 py-1.5 bg-white border border-[#E2D9C8] rounded-xl text-[11px] text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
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
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={0}
                  value={facultyDisplayOrder}
                  onChange={(e) => setFacultyDisplayOrder(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>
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
                  NIDN / NUPTK
                </label>
                <input
                  type="text"
                  value={facultyNidn}
                  onChange={(e) => setFacultyNidn(e.target.value)}
                  placeholder="Contoh: 0412038402"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Jabatan Struktural / Peran
                </label>
                <input
                  type="text"
                  value={facultyTitles}
                  onChange={(e) => setFacultyTitles(e.target.value)}
                  placeholder="Dekan / Dosen Fakultas Hukum"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Jabatan Fungsional
                </label>
                <select
                  value={facultyFunctionalRank}
                  onChange={(e) => setFacultyFunctionalRank(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                >
                  <option value="">(Belum ada)</option>
                  <option value="Tenaga Pendidik">Tenaga Pendidik</option>
                  <option value="Asisten Ahli">Asisten Ahli</option>
                  <option value="Lektor">Lektor</option>
                  <option value="Lektor Kepala">Lektor Kepala</option>
                  <option value="Guru Besar">Guru Besar</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Status Dosen
                </label>
                <select
                  value={facultyEmploymentType}
                  onChange={(e) => setFacultyEmploymentType(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                >
                  <option value="DOSEN_TETAP">Dosen Tetap</option>
                  <option value="DOSEN_TIDAK_TETAP">Dosen Tidak Tetap</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] mb-1">
                  Catatan Akademik
                </label>
                <select
                  value={facultyAcademicNote}
                  onChange={(e) => setFacultyAcademicNote(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
                >
                  <option value="">(Tidak ada)</option>
                  <option value="Doktor">Doktor</option>
                  <option value="Studi Lanjut">Studi Lanjut</option>
                </select>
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
                Tautan Profil SINTA / Riset (Opsional)
              </label>
              <input
                type="url"
                value={facultyResearchLink}
                onChange={(e) => setFacultyResearchLink(e.target.value)}
                placeholder="https://sinta.kemdikbud.go.id/..."
                className="w-full px-3.5 py-2 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none"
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
                disabled={isSubmitting || isUploadingPhoto}
                className="w-full py-3 bg-[#710912] hover:bg-[#48060B] text-white text-xs font-bold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>
                    {editingFaculty
                      ? "Simpan Perubahan Dosen"
                      : "Daftarkan ke Dewan Pengajar"}
                  </span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
