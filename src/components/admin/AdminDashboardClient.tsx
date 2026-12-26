"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  initialFaculty,
  PostItem,
  EventItem,
  FacultyItem,
  KlbhCaseItem,
} from "@/data/initialData";
import { AdminSidebar, AdminViewType } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminOverviewView } from "@/components/admin/AdminOverviewView";
import { AdminArticlesView } from "@/components/admin/AdminArticlesView";
import { AdminAgendaView } from "@/components/admin/AdminAgendaView";
import { AdminFacultyView } from "@/components/admin/AdminFacultyView";
import {
  AdminFacilitiesView,
  type AdminFacilityItem,
} from "@/components/admin/AdminFacilitiesView";
import {
  AdminStudyCentersView,
  type AdminStudyCenterItem,
} from "@/components/admin/AdminStudyCentersView";
import { AdminLeadershipView } from "@/components/admin/AdminLeadershipView";
import { AdminProfileView } from "@/components/admin/AdminProfileView";
import { AdminKlbhView } from "@/components/admin/AdminKlbhView";
import type { LeadershipPeriodDTO } from "@/lib/leadershipService";
import type { AboutPageDataDTO } from "@/lib/profileService";
import { AdminSecurityView } from "@/components/admin/AdminSecurityView";
import { AdminCreateModal } from "@/components/admin/AdminCreateModal";
import { AdminSearchModal } from "@/components/admin/AdminSearchModal";
import {
  CheckCircle,
  X,
  Users,
  FileText,
  CalendarDays,
  FileSignature,
} from "lucide-react";

import type { DashboardSummary } from "@/lib/admin-dashboard";

interface AdminDashboardClientProps {
  currentUser: {
    id: number;
    name: string;
    email: string;
    role: string;
    roleLabel: string;
  };
  stats: {
    userCount: number;
    dbPostCount: number;
    dbEventCount: number;
  };
  dashboardSummary: DashboardSummary;
  initialDbPosts?: PostItem[];
  initialDbEvents?: EventItem[];
  initialDbFaculty?: FacultyItem[];
  initialDbKlbhCases?: KlbhCaseItem[];
  initialLeadershipPeriods?: LeadershipPeriodDTO[];
  initialAboutData?: AboutPageDataDTO;
  initialDbFacilities?: AdminFacilityItem[];
  initialDbStudyCenters?: AdminStudyCenterItem[];
}

export function AdminDashboardClient({
  currentUser,
  stats,
  dashboardSummary,
  initialDbPosts,
  initialDbEvents,
  initialDbFaculty,
  initialDbKlbhCases,
  initialLeadershipPeriods,
  initialAboutData,
  initialDbFacilities,
  initialDbStudyCenters,
}: AdminDashboardClientProps) {
  const [activeView, setActiveView] = useState<AdminViewType>("overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createModalTab, setCreateModalTab] = useState<"post" | "event" | "faculty">("post");
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [editingFaculty, setEditingFaculty] = useState<FacultyItem | null>(null);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const [posts, setPosts] = useState<PostItem[]>(initialDbPosts ?? []);
  const [events, setEvents] = useState<EventItem[]>(initialDbEvents ?? []);
  const [faculty, setFaculty] = useState<FacultyItem[]>(initialDbFaculty ?? initialFaculty);
  const [facilities, setFacilities] = useState<AdminFacilityItem[]>(initialDbFacilities ?? []);
  const [studyCenters, setStudyCenters] = useState<AdminStudyCenterItem[]>(
    initialDbStudyCenters ?? []
  );
  const [klbhCases, setKlbhCases] = useState<KlbhCaseItem[]>(initialDbKlbhCases ?? []);
  const [leadershipPeriods, setLeadershipPeriods] = useState<LeadershipPeriodDTO[]>(
    initialLeadershipPeriods ?? []
  );
  const [aboutData, setAboutData] = useState<AboutPageDataDTO>(
    initialAboutData ?? {
      profile: {
        id: "main",
        heroEyebrow: "PROFIL & IDENTITAS INSTITUSI",
        heroTitle: "Tentang Fakultas Hukum Universitas Pelita Bangsa",
        heroSubtitle: "",
        deanMessageTitle: "Amanat Dekan Fakultas Hukum",
        deanMessageBody: "",
        deanSignatureName: "Dekan Fakultas Hukum",
        deanSignatureRole: "Fakultas Hukum Universitas Pelita Bangsa",
        visionText: "",
        historyTitle: "Sejarah Fakultas Hukum",
        historySubtitle: "",
        historyIntroBox: "",
        contactPhone: null,
        contactWhatsappUrl: null,
        updatedAt: "",
      },
      missions: [],
      milestones: [],
    }
  );
  const [summary, setSummary] = useState<DashboardSummary>(dashboardSummary);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const refreshDashboardSummary = async () => {
    try {
      const res = await fetch("/api/admin/dashboard-summary", {
        cache: "no-store",
      });
      const json = await res.json();
      if (json?.success && json?.data) {
        setSummary(json.data);
      }
    } catch {
      // Abaikan jika gagal menyegarkan ringkasan di latar belakang
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openCreateModal = (tab: "post" | "event" | "faculty" = "post") => {
    setEditingPost(null);
    setEditingEvent(null);
    setEditingFaculty(null);
    setCreateModalTab(tab);
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    setEditingPost(null);
    setEditingEvent(null);
    setEditingFaculty(null);
  };

  const handlePostCreated = (newPost: PostItem) => {
    setPosts((prev) => [newPost, ...prev]);
    void refreshDashboardSummary();
  };

  const handlePostUpdated = (updatedPost: PostItem) => {
    setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
    void refreshDashboardSummary();
  };

  const handleDeletePost = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (result.success) {
        setPosts((prev) => prev.filter((p) => p.id !== id));
        showToast("Berita berhasil dihapus dari database.");
        void refreshDashboardSummary();
      } else {
        showToast(result.error || "Gagal menghapus berita.");
      }
    } catch {
      showToast("Terjadi kendala saat menghapus berita.");
    }
  };

  const handleTogglePostStatus = async (post: PostItem) => {
    const nextStatus = post.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (result.success) {
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, status: nextStatus } : p))
        );
        showToast(
          nextStatus === "PUBLISHED"
            ? "Berita diterbitkan ke website."
            : "Berita dipindahkan ke Draf."
        );
        void refreshDashboardSummary();
      } else {
        showToast(result.error || "Gagal mengubah status berita.");
      }
    } catch {
      showToast("Terjadi kendala saat mengubah status berita.");
    }
  };

  const handleEventCreated = (newEvent: EventItem) => {
    setEvents((prev) => [newEvent, ...prev]);
    void refreshDashboardSummary();
  };

  const handleEventUpdated = (updatedEvent: EventItem) => {
    setEvents((prev) => prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e)));
    void refreshDashboardSummary();
  };

  const handleDeleteEvent = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (result.success) {
        setEvents((prev) => prev.filter((e) => e.id !== id));
        showToast("Agenda acara berhasil dihapus dari database.");
        void refreshDashboardSummary();
      } else {
        showToast(result.error || "Gagal menghapus agenda.");
      }
    } catch {
      showToast("Terjadi kendala saat menghapus agenda.");
    }
  };

  const handleToggleEventStatus = async (event: EventItem) => {
    const nextStatus = event.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await fetch(`/api/admin/events/${event.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (result.success) {
        setEvents((prev) =>
          prev.map((e) => (e.id === event.id ? { ...e, status: nextStatus } : e))
        );
        showToast(
          nextStatus === "PUBLISHED"
            ? "Agenda acara diterbitkan ke website."
            : "Agenda acara dipindahkan ke Draf."
        );
        void refreshDashboardSummary();
      } else {
        showToast(result.error || "Gagal mengubah status agenda.");
      }
    } catch {
      showToast("Terjadi kendala saat mengubah status agenda.");
    }
  };

  const handleFacultyCreated = (newFaculty: FacultyItem) => {
    setFaculty((prev) => [...prev, newFaculty]);
  };

  const handleFacultyUpdated = (updatedFaculty: FacultyItem) => {
    setFaculty((prev) =>
      prev.map((f) => (f.id === updatedFaculty.id ? updatedFaculty : f))
    );
  };

  const handleDeleteFaculty = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/faculty/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (result.success) {
        setFaculty((prev) => prev.filter((f) => f.id !== id));
        showToast("Data dosen berhasil dihapus permanen dari database & display.");
      } else {
        showToast(result.error || "Gagal menghapus data dosen.");
      }
    } catch {
      showToast("Terjadi kendala saat menghapus data dosen.");
    }
  };

  const handleToggleFaculty = async (id: number) => {
    const target = faculty.find((f) => f.id === id);
    if (!target) return;
    const nextActive = !target.isActive;
    try {
      const res = await fetch(`/api/admin/faculty/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const result = await res.json();
      if (result.success) {
        setFaculty((prev) =>
          prev.map((f) => (f.id === id ? { ...f, isActive: nextActive } : f))
        );
        showToast(
          nextActive
            ? "Dosen ditampilkan kembali di website."
            : "Dosen disembunyikan dari display website."
        );
      } else {
        showToast(result.error || "Gagal mengubah status tampilan dosen.");
      }
    } catch {
      showToast("Terjadi kendala saat mengubah status dosen.");
    }
  };

  const handleKlbhCreated = (newCase: KlbhCaseItem) => {
    setKlbhCases((prev) => [newCase, ...prev]);
    void refreshDashboardSummary();
  };

  const handleKlbhUpdated = (updatedCase: KlbhCaseItem) => {
    setKlbhCases((prev) =>
      prev.map((c) => (c.id === updatedCase.id ? updatedCase : c))
    );
    void refreshDashboardSummary();
  };

  const handleKlbhDeleted = (id: number) => {
    setKlbhCases((prev) => prev.filter((c) => c.id !== id));
    void refreshDashboardSummary();
  };

  const totalBerita = posts.length;
  const totalAgenda = events.length;
  const activeKlbhCount = klbhCases.filter((c) => c.stage !== "SELESAI").length;
  // Admin group manages & approves; standard users (Dosen & Mahasiswa) only view schedule & use E-Sign.
  const isAdminGroup = ["SUPER_ADMIN", "ADMIN", "DEKAN", "WADEK"].includes(
    currentUser.role
  );
  const isReadOnlyAgenda = !isAdminGroup;

  const handleSafeSetActiveView = (view: AdminViewType) => {
    if (
      !isAdminGroup &&
      view !== "overview" &&
      view !== "agenda" &&
      view !== "esign"
    ) {
      return;
    }
    setActiveView(view);
  };

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#0D0D0D] font-sans antialiased selection:bg-[#710912] selection:text-white">
      <AdminSidebar
        activeView={activeView}
        setActiveView={handleSafeSetActiveView}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
        postCount={totalBerita}
        eventCount={totalAgenda}
        facultyCount={faculty.length}
        facilityCount={facilities.length}
        studyCenterCount={studyCenters.length}
        leadershipCount={leadershipPeriods.length}
        klbhCount={activeKlbhCount}
        esignCount={summary.kpi.esignBadgeCount}
        userRole={currentUser.role}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <AdminHeader
          onOpenSearch={() => setIsSearchModalOpen(true)}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          onNavigateToView={(view) => handleSafeSetActiveView(view)}
          actionQueue={summary.actionQueue}
          currentUser={currentUser}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeView === "overview" && isAdminGroup && (
            <section
              aria-label="Ringkasan Sistem"
              className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <Link
                href="/admin/users"
                className="group bg-white rounded-lg border border-[#E2D9C8] hover:border-[#710912] p-5 flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5854] block mb-1">
                    Pengguna Terdaftar
                  </span>
                  <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
                    {stats.userCount}
                  </span>
                  <span className="text-xs text-[#710912] font-medium block mt-1">
                    Kelola akun
                  </span>
                </div>
                <div className="w-10 h-10 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center text-[#710912] shrink-0">
                  <Users className="w-5 h-5" />
                </div>
              </Link>

              <button
                type="button"
                onClick={() => setActiveView("articles")}
                className="group bg-white rounded-lg border border-[#E2D9C8] hover:border-[#710912] p-5 flex items-center justify-between transition-colors cursor-pointer text-left"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5854] block mb-1">
                    Berita &amp; Artikel
                  </span>
                  <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
                    {totalBerita}
                  </span>
                  <span className="text-xs text-[#710912] font-medium block mt-1">
                    Kelola naskah
                  </span>
                </div>
                <div className="w-10 h-10 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center text-[#710912] shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveView("agenda")}
                className="group bg-white rounded-lg border border-[#E2D9C8] hover:border-[#710912] p-5 flex items-center justify-between transition-colors cursor-pointer text-left"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5854] block mb-1">
                    Agenda &amp; Jadwal Lab
                  </span>
                  <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
                    {totalAgenda}
                  </span>
                  <span className="text-xs text-[#710912] font-medium block mt-1">
                    Buka jadwal
                  </span>
                </div>
                <div className="w-10 h-10 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center text-[#710912] shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
              </button>
            </section>
          )}

          {activeView === "overview" && (
            <AdminOverviewView
              events={events}
              summary={summary}
              onOpenCreateModal={(tab = "post") => openCreateModal(tab)}
              onNavigateToTab={(tab) => handleSafeSetActiveView(tab)}
              currentUser={currentUser}
            />
          )}

          {activeView === "articles" && isAdminGroup && (
            <AdminArticlesView
              posts={posts}
              publishedThisWeek={summary.weeklyPublications.totalLast7Days}
              publishedThisMonth={summary.kpi.publishedPostsThisMonth}
              onDeletePost={handleDeletePost}
              onToggleStatus={handleTogglePostStatus}
            />
          )}

          {activeView === "agenda" && (
            <AdminAgendaView
              events={events}
              serverTodayIso={summary.serverTodayIso}
              onDeleteEvent={handleDeleteEvent}
              onEditEvent={(event) => {
                setEditingPost(null);
                setEditingEvent(event);
                setIsCreateModalOpen(true);
              }}
              onToggleStatus={handleToggleEventStatus}
              onOpenCreateModal={() => openCreateModal("event")}
              readOnly={isReadOnlyAgenda}
            />
          )}

          {activeView === "esign" && (
            <section className="bg-white rounded-lg border border-[#E2D9C8] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2D9C8]">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center text-[#710912] shrink-0">
                    <FileSignature className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#710912] block mb-1">
                      Layanan E-Sign
                    </span>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0D0D0D]">
                      Tanda Tangan Elektronik FH UPB
                    </h2>
                    <p className="text-xs text-[#544942] mt-1">
                      Pengajuan tanda tangan elektronik (unggah PDF atau buat dari templat surat), verifikasi nomor surat Admin, hingga pengesahan Dekan atau Kaprodi dengan QR dan hash SHA-256.
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin/esign"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold transition-colors shrink-0"
                >
                  <FileSignature className="w-4 h-4" />
                  <span>Buka Layanan E-Sign</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-md bg-[#FAF7F2] border border-[#E2D9C8]">
                  <span className="font-bold text-[#710912] block mb-1">
                    1. Pengajuan Hybrid
                  </span>
                  <p className="text-[#544942] leading-relaxed">
                    Pemohon mengunggah PDF mandiri atau mengisi formulir templat surat fakultas.
                  </p>
                </div>
                <div className="p-4 rounded-md bg-[#FAF7F2] border border-[#E2D9C8]">
                  <span className="font-bold text-[#710912] block mb-1">
                    2. Verifikasi &amp; Penomoran
                  </span>
                  <p className="text-[#544942] leading-relaxed">
                    Admin memverifikasi kelengkapan berkas, menerbitkan nomor surat resmi, atau memberi catatan revisi.
                  </p>
                </div>
                <div className="p-4 rounded-md bg-[#FAF7F2] border border-[#E2D9C8]">
                  <span className="font-bold text-[#710912] block mb-1">
                    3. Pengesahan Pimpinan
                  </span>
                  <p className="text-[#544942] leading-relaxed">
                    Dekan atau Kaprodi menandatangani dokumen secara elektronik lengkap dengan QR verifikasi dan hash SHA-256.
                  </p>
                </div>
              </div>
            </section>
          )}

          {activeView === "faculty" && isAdminGroup && (
            <AdminFacultyView
              faculty={faculty}
              onToggleFacultyStatus={handleToggleFaculty}
              onEditFaculty={(item) => {
                setEditingPost(null);
                setEditingEvent(null);
                setEditingFaculty(item);
                setIsCreateModalOpen(true);
              }}
              onDeleteFaculty={handleDeleteFaculty}
              onOpenCreateModal={() => openCreateModal("faculty")}
            />
          )}

          {activeView === "facilities" && isAdminGroup && (
            <AdminFacilitiesView
              facilities={facilities}
              setFacilities={setFacilities}
              showToast={showToast}
            />
          )}

          {activeView === "studyCenters" && isAdminGroup && (
            <AdminStudyCentersView
              studyCenters={studyCenters}
              setStudyCenters={setStudyCenters}
              showToast={showToast}
            />
          )}

          {activeView === "leadership" && isAdminGroup && (
            <AdminLeadershipView
              periods={leadershipPeriods}
              setPeriods={setLeadershipPeriods}
              faculty={faculty}
              onShowToast={showToast}
            />
          )}

          {activeView === "profile" && isAdminGroup && (
            <AdminProfileView
              aboutData={aboutData}
              setAboutData={setAboutData}
              onShowToast={showToast}
            />
          )}

          {activeView === "klbh" && isAdminGroup && (
            <AdminKlbhView
              cases={klbhCases}
              onCaseCreated={handleKlbhCreated}
              onCaseUpdated={handleKlbhUpdated}
              onCaseDeleted={handleKlbhDeleted}
              showToast={showToast}
            />
          )}

          {activeView === "security" && currentUser.role === "SUPER_ADMIN" && (
            <AdminSecurityView />
          )}
        </main>
      </div>

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50" role="status">
          <div className="bg-[#0D0D0D] text-white px-4 py-3 rounded-md shadow-lg flex items-center gap-3 border border-white/10 text-xs">
            <CheckCircle className="w-4 h-4 text-[#C28D39] shrink-0" />
            <span className="font-medium">{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Tutup notifikasi"
              className="p-1 hover:bg-white/10 rounded text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {isCreateModalOpen && (
        <AdminCreateModal
          key={
            editingPost
              ? `edit-post-${editingPost.id}`
              : editingEvent
                ? `edit-event-${editingEvent.id}`
                : editingFaculty
                  ? `edit-faculty-${editingFaculty.id}`
                  : `create-${createModalTab}`
          }
          isOpen={isCreateModalOpen}
          onClose={closeCreateModal}
          defaultTab={createModalTab}
          editingPost={editingPost}
          editingEvent={editingEvent}
          editingFaculty={editingFaculty}
          currentUserName={currentUser.name}
          onPostCreated={handlePostCreated}
          onPostUpdated={handlePostUpdated}
          onEventCreated={handleEventCreated}
          onEventUpdated={handleEventUpdated}
          onFacultyCreated={handleFacultyCreated}
          onFacultyUpdated={handleFacultyUpdated}
          showToast={showToast}
        />
      )}

      <AdminSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        posts={posts}
        events={events}
        faculty={faculty}
        onNavigateToView={(view) => handleSafeSetActiveView(view)}
        userRole={currentUser.role}
      />
    </div>
  );
}

