"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { EsignCheckpointStepper } from "@/components/admin/EsignCheckpointStepper";
import type { ActionQueueItem } from "@/lib/admin-dashboard";
import type { SerializedEsignRequest } from "@/lib/esign-queries";
import {
  FileSignature,
  Plus,
  Search,
  Upload,
  FileText,
  Eye,
  Download,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquareText,
  ShieldCheck,
  ExternalLink,
  X,
  Lock,
  Send,
  RotateCcw,
  Ban,
  History,
  QrCode,
  GraduationCap,
  BookOpen,
  Briefcase,
  Landmark,
  Users,
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";

interface EsignDashboardClientProps {
  currentUser: {
    id: number;
    name: string;
    email: string;
    identifier: string | null;
    role: string;
    roleLabel: string;
  };
  initialRequests: SerializedEsignRequest[];
  initialBadgeCount: number;
  actionQueue: {
    items: ActionQueueItem[];
    totalCount: number;
  };
  initialTab?: string;
  initialSelectedId?: string;
}

type StatusKey = SerializedEsignRequest["status"];
type SignerTarget = "DEKAN" | "KAPRODI" | "DEKAN_AND_KAPRODI";

const STATUS_META: Record<
  StatusKey,
  {
    label: string;
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  SUBMITTED: {
    label: "Menunggu Verifikasi Admin",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    icon: Clock,
  },
  REVISION_NEEDED: {
    label: "Perlu Revisi",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
    icon: RotateCcw,
  },
  PENDING_SIGNATURE: {
    label: "Menunggu TTD Pimpinan",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
    icon: FileSignature,
  },
  SIGNED: {
    label: "Selesai / Sah",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Ditolak",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    icon: XCircle,
  },
};

const TEMPLATE_OPTIONS = [
  {
    value: "SURAT_AKTIF_KULIAH",
    label: "Surat Aktif Kuliah",
    audience: "Mahasiswa",
    desc: "Keterangan resmi status mahasiswa aktif untuk beasiswa, BPJS, atau instansi.",
    icon: GraduationCap,
    roles: ["MAHASISWA", "ADMIN", "SUPER_ADMIN", "DEKAN", "WADEK"],
  },
  {
    value: "SURAT_IZIN_PENELITIAN",
    label: "Surat Izin Penelitian",
    audience: "Mahasiswa",
    desc: "Surat pengantar resmi pengambilan data skripsi/riset ke pengadilan atau instansi.",
    icon: BookOpen,
    roles: ["MAHASISWA", "ADMIN", "SUPER_ADMIN", "DEKAN", "WADEK"],
  },
  {
    value: "SURAT_TUGAS_DOSEN",
    label: "Surat Tugas Dosen",
    audience: "Dosen",
    desc: "Penugasan resmi kegiatan Tri Dharma, seminar nasional, atau pengabdian masyarakat.",
    icon: Briefcase,
    roles: ["DOSEN", "ADMIN", "SUPER_ADMIN", "DEKAN", "WADEK"],
  },
] as const;

const SIGNER_TARGET_OPTIONS: Array<{
  value: SignerTarget;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "DEKAN",
    label: "Dekan Fakultas",
    sublabel: "1 Tanda Tangan (Kanan Bawah)",
    icon: Landmark,
  },
  {
    value: "KAPRODI",
    label: "Kaprodi Ilmu Hukum",
    sublabel: "1 Tanda Tangan (Kanan Bawah)",
    icon: BookOpen,
  },
  {
    value: "DEKAN_AND_KAPRODI",
    label: "Dekan & Kaprodi",
    sublabel: "2 Tanda Tangan Berdampingan",
    icon: Users,
  },
];

const QR_PRESETS = [
  { key: "right", label: "Kanan Bawah", x: 420, y: 80 },
  { key: "left", label: "Kiri Bawah", x: 40, y: 80 },
  { key: "center", label: "Tengah Bawah", x: 200, y: 80 },
] as const;

function formatDateId(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTimeId(iso: string | null): string {
  if (!iso) return "-";
  return (
    new Date(iso).toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

function getTargetLabel(target: SignerTarget | string): string {
  if (target === "KAPRODI") return "Kaprodi";
  if (target === "DEKAN_AND_KAPRODI") return "Dekan & Kaprodi (2 TTD)";
  return "Dekan";
}

export function EsignDashboardClient({
  currentUser,
  initialRequests,
  actionQueue,
  initialTab,
  initialSelectedId,
}: EsignDashboardClientProps) {
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [requests, setRequests] =
    useState<SerializedEsignRequest[]>(initialRequests);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isPollingSync, setIsPollingSync] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isVerifier =
    currentUser.role === "ADMIN" || currentUser.role === "SUPER_ADMIN";
  const isSigner =
    currentUser.role === "DEKAN" ||
    currentUser.role === "WADEK" ||
    currentUser.role === "SUPER_ADMIN";
  const isPimpinanOnly =
    currentUser.role === "DEKAN" || currentUser.role === "WADEK";

  type WorkspaceTab = "verify" | "sign" | "archive" | "mine";
  const defaultTab: WorkspaceTab = useMemo(() => {
    if (
      initialTab === "verify" &&
      (currentUser.role === "ADMIN" || currentUser.role === "SUPER_ADMIN")
    ) {
      return "verify";
    }
    if (
      initialTab === "sign" &&
      (currentUser.role === "DEKAN" ||
        currentUser.role === "WADEK" ||
        currentUser.role === "SUPER_ADMIN")
    ) {
      return "sign";
    }
    if (currentUser.role === "ADMIN" || currentUser.role === "SUPER_ADMIN") {
      return "verify";
    }
    if (currentUser.role === "DEKAN" || currentUser.role === "WADEK") {
      return "sign";
    }
    return "mine";
  }, [currentUser.role, initialTab]);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(defaultTab);

  // Split-view inspect / verify / sign modal state
  const initialSelected = initialSelectedId
    ? initialRequests.find((r) => r.id === initialSelectedId) || null
    : null;
  const [selectedDoc, setSelectedDoc] =
    useState<SerializedEsignRequest | null>(initialSelected);
  const [previewFileSource, setPreviewFileSource] = useState<"draft" | "signed">(
    initialSelected?.signedFileUrl ? "signed" : "draft"
  );

  // Revision note quick modal
  const [notesModalDoc, setNotesModalDoc] =
    useState<SerializedEsignRequest | null>(null);

  // Admin Verify Form State
  const [verifyDocNumber, setVerifyDocNumber] = useState(
    initialSelected?.documentNumber || ""
  );
  const [verifyNotes, setVerifyNotes] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  // Signer Password Confirmation & Slot Choice & Reject Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [signerPassword, setSignerPassword] = useState("");
  const [selectedSignerSlot, setSelectedSignerSlot] = useState<
    "DEKAN" | "KAPRODI"
  >(currentUser.role === "WADEK" ? "KAPRODI" : "DEKAN");
  const [isRejectBoxOpen, setIsRejectBoxOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [isSigning, setIsSigning] = useState(false);

  // Create E-Sign Modal State
  const availableTemplates = useMemo(
    () =>
      TEMPLATE_OPTIONS.filter((t) =>
        (t.roles as readonly string[]).includes(currentUser.role)
      ),
    [currentUser.role]
  );

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createModeTab, setCreateModeTab] = useState<
    "TEMPLATE_GENERATE" | "UPLOAD_PDF"
  >("TEMPLATE_GENERATE");
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

  // Template fields (only prefill requester details when user is actually Mahasiswa or Dosen)
  const [templateType, setTemplateType] = useState<string>(
    availableTemplates[0]?.value || "SURAT_AKTIF_KULIAH"
  );
  const [createTitle, setCreateTitle] = useState("");
  const [signerRoleTarget, setSignerRoleTarget] =
    useState<SignerTarget>("DEKAN");

  const [tplNama, setTplNama] = useState(
    currentUser.role === "MAHASISWA" ? currentUser.name : ""
  );
  const [tplNim, setTplNim] = useState(
    currentUser.role === "MAHASISWA" ? currentUser.identifier || "" : ""
  );
  const [tplProdi, setTplProdi] = useState("Ilmu Hukum (S1)");
  const [tplSemester, setTplSemester] = useState("");
  const [tplTahunAkademik, setTplTahunAkademik] = useState("2026/2027");
  const [tplKeperluan, setTplKeperluan] = useState("");
  const [tplJudulPenelitian, setTplJudulPenelitian] = useState("");
  const [tplInstansiTujuan, setTplInstansiTujuan] = useState("");
  const [tplWaktuPelaksanaan, setTplWaktuPelaksanaan] = useState("");

  const [tplNamaDosen, setTplNamaDosen] = useState(
    currentUser.role === "DOSEN" ? currentUser.name : ""
  );
  const [tplNidn, setTplNidn] = useState(
    currentUser.role === "DOSEN" ? currentUser.identifier || "" : ""
  );
  const [tplJabatanFungsional, setTplJabatanFungsional] = useState("");
  const [tplNamaKegiatan, setTplNamaKegiatan] = useState("");
  const [tplTanggalTempat, setTplTanggalTempat] = useState("");
  const [tplKeterangan, setTplKeterangan] = useState("");

  // UPLOAD_PDF fields
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [qrPage, setQrPage] = useState(1);
  const [qrPreset, setQrPreset] = useState<"right" | "left" | "center">("right");

  const prevRequestsRef = useRef<Map<string, SerializedEsignRequest>>(
    new Map(initialRequests.map((r) => [r.id, r]))
  );

  const syncRequests = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!options?.silent) setIsPollingSync(true);
      try {
        const res = await fetch("/api/esign", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (!json?.success || !Array.isArray(json.data)) return;

        const nextList = json.data as SerializedEsignRequest[];
        const prevMap = prevRequestsRef.current;

        // Notify on real-time state changes from other actors
        if (options?.silent) {
          for (const item of nextList) {
            const prev = prevMap.get(item.id);
            if (!prev) {
              if (item.status === "SUBMITTED" && isVerifier) {
                toast.info(`Pengajuan baru: ${item.trackingCode}`, {
                  description: `${item.title} (${item.requester.name})`,
                });
              } else if (item.status === "PENDING_SIGNATURE" && isSigner) {
                toast.info(`Siap ditandatangani: ${item.trackingCode}`, {
                  description: item.title,
                });
              }
            } else {
              const statusChanged = prev.status !== item.status;
              const partialDekanChanged =
                !prev.dekanSignedAt && Boolean(item.dekanSignedAt);
              const partialKaprodiChanged =
                !prev.kaprodiSignedAt && Boolean(item.kaprodiSignedAt);

              if (statusChanged) {
                if (item.status === "SIGNED") {
                  toast.success(`Dokumen sah & selesai: ${item.trackingCode}`, {
                    description: `${item.title} telah selesai ditandatangani.`,
                  });
                } else if (item.status === "PENDING_SIGNATURE") {
                  toast.info(`Terverifikasi Admin: ${item.trackingCode}`, {
                    description: `${item.title} diteruskan ke Pimpinan.`,
                  });
                } else if (item.status === "REVISION_NEEDED") {
                  toast.warning(`Revisi diminta: ${item.trackingCode}`, {
                    description: item.notes || item.title,
                  });
                } else if (item.status === "REJECTED") {
                  toast.error(`Dokumen ditolak: ${item.trackingCode}`, {
                    description: item.notes || item.title,
                  });
                }
              } else if (partialDekanChanged || partialKaprodiChanged) {
                const who = partialDekanChanged ? "Dekan" : "Kaprodi";
                toast.info(`TTD ${who} selesai (${item.trackingCode})`, {
                  description: `Menunggu tanda tangan pihak kedua.`,
                });
              }
            }
          }
        }

        prevRequestsRef.current = new Map(nextList.map((r) => [r.id, r]));
        setRequests(nextList);
        setLastSyncedAt(new Date());

        setSelectedDoc((curr) => {
          if (!curr) return null;
          return nextList.find((r) => r.id === curr.id) || curr;
        });
      } catch {
        // silent ignore
      } finally {
        if (!options?.silent) setIsPollingSync(false);
      }
    },
    [isSigner, isVerifier]
  );

  // Real-time polling every 5 seconds when tab is visible
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncRequests({ silent: true });
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [syncRequests]);

  const openDocumentModal = (doc: SerializedEsignRequest) => {
    setSelectedDoc(doc);
    setPreviewFileSource(doc.signedFileUrl ? "signed" : "draft");
    setVerifyDocNumber(doc.documentNumber || "");
    setVerifyNotes("");
    setSignerPassword("");
    setIsPasswordModalOpen(false);
    setIsRejectBoxOpen(false);
    setRejectReason("");

    // Pre-select unsigned slot automatically
    if (doc.signerRoleTarget === "KAPRODI") {
      setSelectedSignerSlot("KAPRODI");
    } else if (doc.signerRoleTarget === "DEKAN") {
      setSelectedSignerSlot("DEKAN");
    } else {
      if (currentUser.role === "WADEK" && !doc.kaprodiSignedAt) {
        setSelectedSignerSlot("KAPRODI");
      } else if (!doc.dekanSignedAt) {
        setSelectedSignerSlot("DEKAN");
      } else {
        setSelectedSignerSlot("KAPRODI");
      }
    }
  };

  const handleCopyVerifyLink = async (token: string, id: string) => {
    const url = `${window.location.origin}/verifikasi/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      toast.success("Tautan verifikasi publik disalin ke clipboard.");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Gagal menyalin tautan.");
    }
  };

  // Live counts for tabs and sidebar badge
  const verifyQueueCount = useMemo(
    () =>
      requests.filter(
        (r) => r.status === "SUBMITTED" || r.status === "REVISION_NEEDED"
      ).length,
    [requests]
  );
  const submittedOnlyCount = useMemo(
    () => requests.filter((r) => r.status === "SUBMITTED").length,
    [requests]
  );
  const pendingSignCount = useMemo(
    () => requests.filter((r) => r.status === "PENDING_SIGNATURE").length,
    [requests]
  );
  const signedCount = useMemo(
    () => requests.filter((r) => r.status === "SIGNED").length,
    [requests]
  );

  const liveSidebarBadge =
    currentUser.role === "ADMIN" || currentUser.role === "SUPER_ADMIN"
      ? submittedOnlyCount
      : currentUser.role === "DEKAN" || currentUser.role === "WADEK"
      ? pendingSignCount
      : 0;

  const filteredRequests = useMemo(() => {
    return requests.filter((doc) => {
      if (activeTab === "verify") {
        if (doc.status !== "SUBMITTED" && doc.status !== "REVISION_NEEDED") {
          return false;
        }
      } else if (activeTab === "sign") {
        if (doc.status !== "PENDING_SIGNATURE") {
          return false;
        }
      } else if (activeTab === "archive" && isPimpinanOnly) {
        if (doc.status !== "SIGNED") {
          return false;
        }
      } else if (statusFilter !== "ALL" && doc.status !== statusFilter) {
        return false;
      }

      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.trackingCode.toLowerCase().includes(q) ||
        (doc.documentNumber || "").toLowerCase().includes(q) ||
        doc.requester.name.toLowerCase().includes(q)
      );
    });
  }, [requests, activeTab, isPimpinanOnly, statusFilter, searchQuery]);

  const resetCreateForm = () => {
    setCreateTitle("");
    setTplSemester("");
    setTplKeperluan("");
    setTplJudulPenelitian("");
    setTplInstansiTujuan("");
    setTplWaktuPelaksanaan("");
    setTplNamaKegiatan("");
    setTplTanggalTempat("");
    setTplKeterangan("");
    setUploadFile(null);
    setQrPage(1);
    setQrPreset("right");
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingCreate(true);

    try {
      let response: Response;

      if (createModeTab === "UPLOAD_PDF") {
        if (!uploadFile) {
          toast.error("Pilih berkas PDF terlebih dahulu (maks. 10 MB).");
          setIsSubmittingCreate(false);
          return;
        }
        const preset =
          QR_PRESETS.find((p) => p.key === qrPreset) || QR_PRESETS[0];
        const formData = new FormData();
        formData.append("mode", "UPLOAD_PDF");
        formData.append("title", createTitle.trim());
        formData.append("signerRoleTarget", signerRoleTarget);
        formData.append(
          "qrPosition",
          JSON.stringify(
            signerRoleTarget === "DEKAN_AND_KAPRODI"
              ? { page: qrPage, x: 350, y: 80 }
              : { page: qrPage, x: preset.x, y: preset.y }
          )
        );
        if (signerRoleTarget === "DEKAN_AND_KAPRODI") {
          formData.append(
            "kaprodiQrPosition",
            JSON.stringify({ page: qrPage, x: 56, y: 80 })
          );
        }
        formData.append("file", uploadFile);

        response = await fetch("/api/esign", {
          method: "POST",
          body: formData,
        });
      } else {
        let templateData: Record<string, string> = {};
        if (templateType === "SURAT_AKTIF_KULIAH") {
          templateData = {
            nama: tplNama,
            nim: tplNim,
            programStudi: tplProdi,
            semester: tplSemester,
            ...(tplTahunAkademik ? { tahunAkademik: tplTahunAkademik } : {}),
            keperluan: tplKeperluan,
          };
        } else if (templateType === "SURAT_IZIN_PENELITIAN") {
          templateData = {
            nama: tplNama,
            nim: tplNim,
            programStudi: tplProdi,
            judulPenelitian: tplJudulPenelitian,
            instansiTujuan: tplInstansiTujuan,
            ...(tplWaktuPelaksanaan
              ? { waktuPelaksanaan: tplWaktuPelaksanaan }
              : {}),
          };
        } else if (templateType === "SURAT_TUGAS_DOSEN") {
          templateData = {
            namaDosen: tplNamaDosen,
            nidn: tplNidn,
            ...(tplJabatanFungsional
              ? { jabatanFungsional: tplJabatanFungsional }
              : {}),
            namaKegiatan: tplNamaKegiatan,
            tanggalTempat: tplTanggalTempat,
            ...(tplKeterangan ? { keterangan: tplKeterangan } : {}),
          };
        }

        response = await fetch("/api/esign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "TEMPLATE_GENERATE",
            templateType,
            title: createTitle.trim(),
            signerRoleTarget,
            templateData,
          }),
        });
      }

      const json = await response.json();
      if (!response.ok || !json.success) {
        toast.error(json.error || "Gagal mengajukan permohonan E-Sign.");
        return;
      }

      const created = json.data as SerializedEsignRequest;
      prevRequestsRef.current.set(created.id, created);
      setRequests((prev) => [created, ...prev]);
      setIsCreateOpen(false);
      resetCreateForm();
      toast.success(`Pengajuan ${created.trackingCode} berhasil dikirim!`, {
        description: "Surat kini masuk ke antrean verifikasi Admin.",
      });
      router.refresh();
    } catch {
      toast.error("Terjadi kendala jaringan saat mengirim pengajuan.");
    } finally {
      setIsSubmittingCreate(false);
    }
  };

  const handleVerifyAction = async (
    action: "APPROVE_TO_SIGNER" | "REQUEST_REVISION"
  ) => {
    if (!selectedDoc) return;
    if (action === "REQUEST_REVISION" && verifyNotes.trim().length < 3) {
      toast.error("Catatan revisi wajib diisi minimal 3 karakter.");
      return;
    }

    setIsVerifying(true);
    try {
      const res = await fetch(`/api/esign/${selectedDoc.id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          documentNumber: verifyDocNumber.trim() || null,
          notes: verifyNotes.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error || "Gagal memproses verifikasi dokumen.");
        return;
      }

      if (action === "APPROVE_TO_SIGNER") {
        toast.success(`Dokumen ${selectedDoc.trackingCode} terverifikasi`, {
          description: "Diteruskan ke Pimpinan untuk tanda tangan elektronik.",
        });
      } else {
        toast.warning(`Revisi diminta untuk ${selectedDoc.trackingCode}`, {
          description: verifyNotes.trim(),
        });
      }
      setSelectedDoc(null);
      await syncRequests();
      router.refresh();
    } catch {
      toast.error("Terjadi kendala saat menghubungi server verifikasi.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc) return;
    if (!signerPassword) {
      toast.error("Kata sandi akun wajib diisi untuk menandatangani.");
      return;
    }

    setIsSigning(true);
    try {
      const res = await fetch(`/api/esign/${selectedDoc.id}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SIGN",
          password: signerPassword,
          ...(selectedDoc.signerRoleTarget === "DEKAN_AND_KAPRODI" && {
            signerSlot: selectedSignerSlot,
          }),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error || "Gagal menandatangani dokumen.");
        return;
      }

      const updatedDoc = json.data as SerializedEsignRequest;
      if (updatedDoc.status === "SIGNED") {
        toast.success(
          `Dokumen ${updatedDoc.trackingCode} sah & selesai ditandatangani!`,
          {
            description:
              "PDF resmi ber-QR dan hash SHA-256 telah siap diunduh.",
          }
        );
        setSelectedDoc(null);
      } else {
        toast.info(
          `Tanda tangan ${
            selectedSignerSlot === "DEKAN" ? "Dekan" : "Kaprodi"
          } tersimpan`,
          {
            description: `Menunggu tanda tangan ${
              selectedSignerSlot === "DEKAN" ? "Kaprodi" : "Dekan"
            } untuk mengesahkan dokumen.`,
          }
        );
        setSelectedDoc(updatedDoc);
        setPreviewFileSource("signed");
      }

      setIsPasswordModalOpen(false);
      setSignerPassword("");
      await syncRequests();
      router.refresh();
    } catch {
      toast.error("Terjadi kendala saat memproses tanda tangan.");
    } finally {
      setIsSigning(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!selectedDoc) return;
    if (rejectReason.trim().length < 3) {
      toast.error("Alasan penolakan wajib diisi minimal 3 karakter.");
      return;
    }

    setIsSigning(true);
    try {
      const res = await fetch(`/api/esign/${selectedDoc.id}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REJECT",
          notes: rejectReason.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error || "Gagal menolak dokumen.");
        return;
      }

      toast.error(`Dokumen ${selectedDoc.trackingCode} telah ditolak.`);
      setSelectedDoc(null);
      await syncRequests();
      router.refresh();
    } catch {
      toast.error("Terjadi kendala saat menolak dokumen.");
    } finally {
      setIsSigning(false);
    }
  };

  const activePreviewUrl = selectedDoc
    ? previewFileSource === "signed" && selectedDoc.signedFileUrl
      ? selectedDoc.signedFileUrl
      : selectedDoc.originalFileUrl || selectedDoc.signedFileUrl
    : null;

  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#0D0D0D] font-sans antialiased selection:bg-[#710912] selection:text-white">
      <AdminSidebar
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
        userRole={currentUser.role}
        esignCount={liveSidebarBadge}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <AdminHeader
          onOpenSearch={() => router.push("/admin")}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          actionQueue={actionQueue}
          currentUser={currentUser}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          <section className="bg-white rounded-lg border border-[#E2D9C8] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-md bg-[#710912] text-[#EFE5D2] flex items-center justify-center shrink-0">
                <FileSignature className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#710912]">
                    Layanan E-Sign FH UPB
                  </span>
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0D0D0D] tracking-tight">
                  Layanan Tanda Tangan Elektronik
                </h1>
                <p className="text-xs sm:text-sm text-[#544942] mt-1">
                  {isPimpinanOnly
                    ? "Tinjau pratinjau dokumen terverifikasi dan bubuhkan tanda tangan elektronik ber-QR resmi."
                    : isVerifier
                    ? "Verifikasi pengajuan surat mahasiswa/dosen, terbitkan nomor surat, dan teruskan ke Pimpinan."
                    : "Ajukan penandatanganan dokumen melalui templat resmi fakultas atau unggah PDF mandiri."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => void syncRequests()}
                disabled={isPollingSync}
                title={
                  lastSyncedAt
                    ? `Terakhir sinkron: ${lastSyncedAt.toLocaleTimeString("id-ID")}`
                    : "Segarkan daftar"
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#FAF7F2] hover:bg-[#EFE5D2] border border-[#E2D9C8] text-xs font-semibold text-[#544942] hover:text-[#710912] transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isPollingSync ? "animate-spin text-[#710912]" : ""
                  }`}
                />
                <span>Segarkan</span>
              </button>

              {!isPimpinanOnly && (
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajukan E-Sign</span>
                </button>
              )}
            </div>
          </section>

          {/* KPI Summary Mini Strip */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Total Dokumen",
                value: requests.length,
                tone: "text-[#73655D]",
              },
              {
                label: "Menunggu Verifikasi Admin",
                value: submittedOnlyCount,
                tone: "text-amber-700",
              },
              {
                label: "Menunggu TTD Pimpinan",
                value: pendingSignCount,
                tone: "text-blue-700",
              },
              {
                label: "Selesai / Sah",
                value: signedCount,
                tone: "text-emerald-700",
              },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="bg-white rounded-2xl border border-[#E2D9C8] p-4 shadow-xs"
              >
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider block ${stat.tone}`}
                >
                  {stat.label}
                </span>
                <span className="font-serif text-2xl font-bold text-[#0D0D0D] mt-1 block">
                  {stat.value}
                </span>
              </motion.div>
            ))}
          </section>

          {/* Filter, Tabs & Interactive Checkpoint Cards */}
          <section className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] overflow-hidden">
            {/* Tabs + Search Bar */}
            <div className="p-5 border-b border-[#FAF7F2] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {isVerifier && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("verify")}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === "verify"
                        ? "bg-[#710912] text-white shadow-xs"
                        : "bg-[#FAF7F2] text-[#544942] border border-[#E2D9C8] hover:text-[#0D0D0D]"
                    }`}
                  >
                    <span>Perlu Verifikasi</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        activeTab === "verify"
                          ? "bg-white/20 text-white"
                          : "bg-[#EFE5D2] text-[#710912]"
                      }`}
                    >
                      {verifyQueueCount}
                    </span>
                  </button>
                )}

                {isSigner && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("sign")}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === "sign"
                        ? "bg-[#710912] text-white shadow-xs"
                        : "bg-[#FAF7F2] text-[#544942] border border-[#E2D9C8] hover:text-[#0D0D0D]"
                    }`}
                  >
                    <span>Menunggu Tanda Tangan</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        activeTab === "sign"
                          ? "bg-white/20 text-white"
                          : "bg-[#EFE5D2] text-[#710912]"
                      }`}
                    >
                      {pendingSignCount}
                    </span>
                  </button>
                )}

                {(isVerifier || isPimpinanOnly) && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("archive")}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === "archive"
                        ? "bg-[#710912] text-white shadow-xs"
                        : "bg-[#FAF7F2] text-[#544942] border border-[#E2D9C8] hover:text-[#0D0D0D]"
                    }`}
                  >
                    <span>
                      {isPimpinanOnly
                        ? "Riwayat Ditandatangani"
                        : "Semua Arsip"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        activeTab === "archive"
                          ? "bg-white/20 text-white"
                          : "bg-[#EFE5D2] text-[#710912]"
                      }`}
                    >
                      {isPimpinanOnly ? signedCount : requests.length}
                    </span>
                  </button>
                )}

                {!isVerifier && !isPimpinanOnly && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#710912] text-white text-xs font-semibold">
                    <span>Riwayat Pengajuan Saya ({requests.length})</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#9C8F85] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kode, judul, nomor surat..."
                    className="pl-8 pr-3 py-1.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-full text-xs text-[#0D0D0D] focus:outline-none focus:border-[#710912] focus:bg-white w-56"
                  />
                </div>

                {(activeTab === "archive" || activeTab === "mine") &&
                  !isPimpinanOnly && (
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-1.5 bg-[#FAF7F2] border border-[#E2D9C8] rounded-full text-xs font-medium text-[#544942] focus:outline-none focus:border-[#710912]"
                    >
                      <option value="ALL">Semua Status</option>
                      <option value="SUBMITTED">Menunggu Verifikasi Admin</option>
                      <option value="REVISION_NEEDED">Perlu Revisi</option>
                      <option value="PENDING_SIGNATURE">
                        Menunggu TTD Pimpinan
                      </option>
                      <option value="SIGNED">Selesai / Sah</option>
                      <option value="REJECTED">Ditolak</option>
                    </select>
                  )}
              </div>
            </div>

            {/* Submissions List with Inline Real-Time Checkpoint Chart */}
            {filteredRequests.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center mx-auto text-[#710912]">
                  <FileSignature className="w-6 h-6" />
                </div>
                <p className="font-serif font-bold text-base text-[#0D0D0D]">
                  Belum ada pengajuan pada daftar ini
                </p>
                <p className="text-xs text-[#73655D] max-w-md mx-auto">
                  {!isPimpinanOnly
                    ? "Klik tombol + Ajukan E-Sign untuk memulai pengajuan surat berbasis templat atau unggah PDF."
                    : "Dokumen yang telah diverifikasi Admin dan diteruskan ke Pimpinan akan tampil di sini."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#FAF7F2]">
                {filteredRequests.map((doc, idx) => {
                  const meta = STATUS_META[doc.status];
                  const StatusIcon = meta.icon;
                  return (
                    <motion.article
                      key={doc.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
                      className="p-5 hover:bg-[#FAF7F2]/50 transition-colors space-y-4"
                    >
                      {/* Top Row: Document Identity + Status + Actions */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#710912] bg-[#EFE5D2]/70 px-2.5 py-0.5 rounded-full">
                              {doc.trackingCode}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                            >
                              <StatusIcon className="w-3 h-3" />
                              <span>{meta.label}</span>
                            </span>
                            <span className="text-[11px] text-[#73655D]">
                              {formatDateId(doc.createdAt)}
                            </span>
                          </div>

                          <h3 className="font-serif font-bold text-base text-[#0D0D0D] leading-snug">
                            {doc.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#544942]">
                            <span>
                              Pemohon: <strong>{doc.requester.name}</strong> (
                              {doc.requester.role})
                            </span>
                            <span>&bull;</span>
                            <span>
                              Mode:{" "}
                              <strong>
                                {doc.mode === "TEMPLATE_GENERATE"
                                  ? doc.templateType || "Template"
                                  : "Upload PDF"}
                              </strong>
                            </span>
                            <span>&bull;</span>
                            <span>
                              Target:{" "}
                              <strong>
                                {getTargetLabel(doc.signerRoleTarget)}
                              </strong>
                            </span>
                            {doc.documentNumber && (
                              <>
                                <span>&bull;</span>
                                <span className="font-mono font-bold text-[#710912]">
                                  No: {doc.documentNumber}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {doc.notes && (
                            <button
                              type="button"
                              onClick={() => setNotesModalDoc(doc)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              <MessageSquareText className="w-3.5 h-3.5" />
                              <span>Catatan</span>
                            </button>
                          )}

                          {(() => {
                            const needsVerify =
                              isVerifier &&
                              (doc.status === "SUBMITTED" ||
                                doc.status === "REVISION_NEEDED");
                            const needsSign =
                              isSigner && doc.status === "PENDING_SIGNATURE";
                            const isPrimaryAction = needsVerify || needsSign;

                            return (
                              <button
                                type="button"
                                onClick={() => openDocumentModal(doc)}
                                className={`inline-flex items-center gap-2 rounded-full border transition-all cursor-pointer ${
                                  isPrimaryAction
                                    ? "px-5 py-2.5 bg-[#710912] hover:bg-[#48060B] text-white border-[#710912] text-xs font-bold shadow-md shadow-[#710912]/25 hover:shadow-lg hover:-translate-y-0.5"
                                    : "px-3.5 py-1.5 bg-[#FAF7F2] hover:bg-[#710912] text-[#0D0D0D] hover:text-white border-[#E2D9C8] hover:border-[#710912] text-[11px] font-semibold"
                                }`}
                              >
                                {needsVerify ? (
                                  <ShieldCheck className="w-4 h-4 text-[#EFE5D2]" />
                                ) : needsSign ? (
                                  <FileSignature className="w-4 h-4 text-[#EFE5D2]" />
                                ) : (
                                  <Eye className="w-3.5 h-3.5" />
                                )}
                                <span>
                                  {needsVerify
                                    ? "Verifikasi Sekarang"
                                    : needsSign
                                    ? "Tinjau & TTD"
                                    : "Preview & Detail"}
                                </span>
                              </button>
                            );
                          })()}

                          {doc.status === "SIGNED" && doc.signedFileUrl && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyVerifyLink(
                                    doc.verificationToken,
                                    doc.id
                                  )
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-[#FAF7F2] text-[#544942] border border-[#E2D9C8] text-[11px] font-semibold transition-colors cursor-pointer"
                              >
                                {copiedId === doc.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                <span>Salin Link QR</span>
                              </button>
                              <a
                                href={doc.signedFileUrl}
                                download={`${doc.trackingCode}-signed.pdf`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Unduh PDF Resmi</span>
                              </a>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Real-time Checkpoint Line Chart */}
                      <EsignCheckpointStepper doc={doc} />
                    </motion.article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* MODAL 1: + Ajukan E-Sign (Redesigned Visual Template Picker + Dual Signer Option) */}
      <AnimatePresence>
        {isCreateOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col border border-[#E2D9C8] shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 bg-gradient-to-r from-[#710912] to-[#48060B] text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileSignature className="w-5 h-5 text-[#EFE5D2]" />
                  <div>
                    <h2 className="font-serif text-lg font-bold">
                      Ajukan Layanan E-Sign Baru
                    </h2>
                    <p className="text-[11px] text-[#EFE5D2]/85">
                      Pilih templat surat resmi FH UPB atau unggah dokumen PDF Anda sendiri.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/15 text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 2 Mode Tabs */}
              <div className="px-6 pt-4 pb-3 border-b border-[#FAF7F2] flex items-center gap-2 bg-[#FAF7F2]/80">
                <button
                  type="button"
                  onClick={() => setCreateModeTab("TEMPLATE_GENERATE")}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    createModeTab === "TEMPLATE_GENERATE"
                      ? "bg-[#710912] text-white shadow-xs"
                      : "bg-white text-[#544942] border border-[#E2D9C8] hover:text-[#0D0D0D]"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Buat dari Template</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCreateModeTab("UPLOAD_PDF")}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    createModeTab === "UPLOAD_PDF"
                      ? "bg-[#710912] text-white shadow-xs"
                      : "bg-white text-[#544942] border border-[#E2D9C8] hover:text-[#0D0D0D]"
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload PDF Bebas</span>
                </button>
              </div>

              <form
                onSubmit={handleCreateSubmit}
                className="p-6 overflow-y-auto space-y-5 text-xs"
              >
                {/* STEP 1 FOR TEMPLATE MODE: Visual Template Cards (First & Unmistakable) */}
                {createModeTab === "TEMPLATE_GENERATE" && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-[#0D0D0D] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#710912]" />
                        <span>1. Pilih Templat Surat Resmi ({availableTemplates.length} tersedia)</span>
                      </label>
                      <span className="text-[10px] text-[#73655D]">
                        Klik salah satu kartu templat di bawah
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {availableTemplates.map((tpl) => {
                        const isSelected = templateType === tpl.value;
                        const TplIcon = tpl.icon;
                        return (
                          <button
                            key={tpl.value}
                            type="button"
                            onClick={() => setTemplateType(tpl.value)}
                            className={`relative p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                              isSelected
                                ? "bg-gradient-to-br from-[#EFE5D2]/75 to-white border-[#710912] shadow-md shadow-[#710912]/10"
                                : "bg-[#FAF7F2] border-[#E2D9C8] hover:border-[#710912]/50 hover:bg-white"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div
                                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                  isSelected
                                    ? "bg-[#710912] text-white"
                                    : "bg-white border border-[#E2D9C8] text-[#710912]"
                                }`}
                              >
                                <TplIcon className="w-4 h-4" />
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isSelected
                                    ? "bg-[#710912] text-white"
                                    : "bg-white border border-[#E2D9C8] text-[#544942]"
                                }`}
                              >
                                {isSelected ? "✓ Dipilih" : tpl.audience}
                              </span>
                            </div>

                            <div>
                              <div className="font-serif font-bold text-sm text-[#0D0D0D]">
                                {tpl.label}
                              </div>
                              <p className="text-[11px] text-[#544942] mt-1 leading-relaxed">
                                {tpl.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 2: Visual Signer Target Cards (Single Dekan / Single Kaprodi / BOTH) */}
                <div className="space-y-2.5">
                  <label className="block font-bold text-[#0D0D0D] uppercase tracking-wider text-[11px]">
                    {createModeTab === "TEMPLATE_GENERATE" ? "2. " : "1. "}
                    Pilih Pejabat Penandatangan
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {SIGNER_TARGET_OPTIONS.map((opt) => {
                      const active = signerRoleTarget === opt.value;
                      const OptIcon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSignerRoleTarget(opt.value)}
                          className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                            active
                              ? "bg-[#EFE5D2]/60 border-[#710912] shadow-xs"
                              : "bg-[#FAF7F2] border-[#E2D9C8] hover:bg-white hover:border-[#710912]/40"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              active
                                ? "bg-[#710912] text-white"
                                : "bg-white border border-[#E2D9C8] text-[#710912]"
                            }`}
                          >
                            <OptIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#0D0D0D]">
                              {opt.label}
                            </div>
                            <div className="text-[10px] text-[#73655D] mt-0.5 leading-snug">
                              {opt.sublabel}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Title Input */}
                <div>
                  <label className="block font-bold text-[#0D0D0D] uppercase tracking-wider text-[11px] mb-1.5">
                    Judul Dokumen{" "}
                    {createModeTab === "UPLOAD_PDF" ? "(Wajib)" : "(Opsional)"}
                  </label>
                  <input
                    type="text"
                    required={createModeTab === "UPLOAD_PDF"}
                    value={createTitle}
                    onChange={(e) => setCreateTitle(e.target.value)}
                    placeholder={
                      createModeTab === "TEMPLATE_GENERATE"
                        ? "Kosongkan untuk judul otomatis sesuai nama templat & pemohon"
                        : "Contoh: Surat Permohonan Magang Advokat"
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] text-xs focus:outline-none focus:border-[#710912] focus:bg-white"
                  />
                </div>

                {createModeTab === "TEMPLATE_GENERATE" ? (
                  <div className="space-y-3 pt-1">
                    <label className="block font-bold text-[#0D0D0D] uppercase tracking-wider text-[11px]">
                      3. Lengkapi Data Isian Surat
                    </label>

                    {templateType === "SURAT_AKTIF_KULIAH" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#FAF7F2]/80 p-4 rounded-2xl border border-[#E2D9C8]">
                        <div>
                          <label className="block font-semibold mb-1">
                            Nama Mahasiswa *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplNama}
                            onChange={(e) => setTplNama(e.target.value)}
                            placeholder="Nama lengkap sesuai KTM"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            NIM *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplNim}
                            onChange={(e) => setTplNim(e.target.value)}
                            placeholder="Contoh: 312410001"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            Semester *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplSemester}
                            onChange={(e) => setTplSemester(e.target.value)}
                            placeholder="Contoh: V (Lima) / Ganjil"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            Tahun Akademik
                          </label>
                          <input
                            type="text"
                            value={tplTahunAkademik}
                            onChange={(e) => setTplTahunAkademik(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-semibold mb-1">
                            Keperluan Surat *
                          </label>
                          <textarea
                            required
                            rows={2}
                            value={tplKeperluan}
                            onChange={(e) => setTplKeperluan(e.target.value)}
                            placeholder="Contoh: Pengajuan Beasiswa Pendidikan / Tunjangan Orang Tua"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                      </div>
                    )}

                    {templateType === "SURAT_IZIN_PENELITIAN" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#FAF7F2]/80 p-4 rounded-2xl border border-[#E2D9C8]">
                        <div>
                          <label className="block font-semibold mb-1">
                            Nama Mahasiswa *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplNama}
                            onChange={(e) => setTplNama(e.target.value)}
                            placeholder="Nama lengkap mahasiswa"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            NIM *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplNim}
                            onChange={(e) => setTplNim(e.target.value)}
                            placeholder="Contoh: 312410001"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            Program Studi
                          </label>
                          <input
                            type="text"
                            value={tplProdi}
                            onChange={(e) => setTplProdi(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            Waktu Pelaksanaan
                          </label>
                          <input
                            type="text"
                            value={tplWaktuPelaksanaan}
                            onChange={(e) =>
                              setTplWaktuPelaksanaan(e.target.value)
                            }
                            placeholder="Contoh: Januari - Februari 2027"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-semibold mb-1">
                            Instansi Tujuan *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplInstansiTujuan}
                            onChange={(e) =>
                              setTplInstansiTujuan(e.target.value)
                            }
                            placeholder="Contoh: Pengadilan Negeri Cikarang Kelas II"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-semibold mb-1">
                            Judul Penelitian / Skripsi *
                          </label>
                          <textarea
                            required
                            rows={2}
                            value={tplJudulPenelitian}
                            onChange={(e) =>
                              setTplJudulPenelitian(e.target.value)
                            }
                            placeholder="Masukkan judul lengkap penelitian hukum Anda"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                      </div>
                    )}

                    {templateType === "SURAT_TUGAS_DOSEN" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#FAF7F2]/80 p-4 rounded-2xl border border-[#E2D9C8]">
                        <div>
                          <label className="block font-semibold mb-1">
                            Nama Dosen *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplNamaDosen}
                            onChange={(e) => setTplNamaDosen(e.target.value)}
                            placeholder="Nama lengkap beserta gelar"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            NIDN *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplNidn}
                            onChange={(e) => setTplNidn(e.target.value)}
                            placeholder="Contoh: 0412088901"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            Jabatan Fungsional
                          </label>
                          <input
                            type="text"
                            value={tplJabatanFungsional}
                            onChange={(e) =>
                              setTplJabatanFungsional(e.target.value)
                            }
                            placeholder="Contoh: Lektor / Dosen Tetap"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">
                            Tanggal &amp; Tempat *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplTanggalTempat}
                            onChange={(e) => setTplTanggalTempat(e.target.value)}
                            placeholder="Contoh: 15 Januari 2027, Kampus UPB"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-semibold mb-1">
                            Nama Kegiatan *
                          </label>
                          <input
                            type="text"
                            required
                            value={tplNamaKegiatan}
                            onChange={(e) => setTplNamaKegiatan(e.target.value)}
                            placeholder="Contoh: Narasumber Seminar Nasional Hukum Ketenagakerjaan"
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-semibold mb-1">
                            Keterangan Tambahan
                          </label>
                          <textarea
                            rows={2}
                            value={tplKeterangan}
                            onChange={(e) => setTplKeterangan(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C8]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 pt-1">
                    <div>
                      <label className="block font-bold text-[#0D0D0D] uppercase tracking-wider text-[11px] mb-1.5">
                        2. Unggah Dokumen PDF (Maks. 10 MB) *
                      </label>
                      <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-[#E2D9C8] hover:border-[#710912] bg-[#FAF7F2]/70 cursor-pointer transition-colors text-center">
                        <Upload className="w-6 h-6 text-[#710912] mb-2" />
                        <span className="font-semibold text-[#0D0D0D]">
                          {uploadFile
                            ? `${uploadFile.name} (${(
                                uploadFile.size /
                                (1024 * 1024)
                              ).toFixed(2)} MB)`
                            : "Klik untuk memilih berkas .pdf"}
                        </span>
                        <span className="text-[11px] text-[#73655D] mt-1">
                          Pastikan berkas PDF tidak terenkripsi / tidak dikunci kata sandi.
                        </span>
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          className="hidden"
                          onChange={(e) =>
                            setUploadFile(e.target.files?.[0] || null)
                          }
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF7F2]/70 p-4 rounded-2xl border border-[#E2D9C8]">
                      <div>
                        <label className="block font-semibold mb-1.5 flex items-center gap-1.5">
                          <QrCode className="w-3.5 h-3.5 text-[#710912]" />
                          <span>Posisi Stempel QR TTE</span>
                        </label>
                        {signerRoleTarget === "DEKAN_AND_KAPRODI" ? (
                          <p className="text-[11px] text-[#544942] bg-white p-2.5 rounded-xl border border-[#E2D9C8]">
                            Mode 2 Tanda Tangan otomatis menempatkan QR{" "}
                            <strong>Kaprodi di Kiri Bawah</strong> dan{" "}
                            <strong>Dekan di Kanan Bawah</strong> agar tidak tumpang tindih.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {QR_PRESETS.map((preset) => (
                              <button
                                key={preset.key}
                                type="button"
                                onClick={() => setQrPreset(preset.key)}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                                  qrPreset === preset.key
                                    ? "bg-[#710912] text-white border-[#710912]"
                                    : "bg-white text-[#544942] border-[#E2D9C8]"
                                }`}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block font-semibold mb-1.5">
                          Halaman Penempatan QR
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={qrPage}
                          onChange={(e) =>
                            setQrPage(Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C8]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-[#FAF7F2] flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2.5 rounded-full border border-[#E2D9C8] text-xs font-semibold text-[#544942] hover:bg-[#FAF7F2] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingCreate}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold shadow-xs disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {isSubmittingCreate
                        ? "Memproses Dokumen..."
                        : "Kirim Pengajuan E-Sign"}
                    </span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL 2: Split-View PDF Preview + Checkpoint + Verifikasi Admin / TTD Pimpinan */}
      <AnimatePresence>
        {selectedDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl max-w-6xl w-full max-h-[92vh] flex flex-col border border-[#E2D9C8] shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="px-6 py-4 bg-gradient-to-r from-[#710912] to-[#48060B] text-white flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-[#EFE5D2]">
                    <span className="font-mono font-bold">
                      {selectedDoc.trackingCode}
                    </span>
                    <span>&bull;</span>
                    <span>{STATUS_META[selectedDoc.status].label}</span>
                  </div>
                  <h2 className="font-serif text-base sm:text-lg font-bold truncate">
                    {selectedDoc.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDoc(null)}
                  className="p-1.5 rounded-full hover:bg-white/15 text-white shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Split-View Body */}
              <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left Pane: PDF Preview */}
                <div className="lg:col-span-7 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {selectedDoc.originalFileUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewFileSource("draft")}
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                            previewFileSource === "draft"
                              ? "bg-[#0D0D0D] text-white border-[#0D0D0D]"
                              : "bg-[#FAF7F2] text-[#544942] border-[#E2D9C8]"
                          }`}
                        >
                          Draf Dokumen
                        </button>
                      )}
                      {selectedDoc.signedFileUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewFileSource("signed")}
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                            previewFileSource === "signed"
                              ? "bg-emerald-700 text-white border-emerald-700"
                              : "bg-[#FAF7F2] text-[#544942] border-[#E2D9C8]"
                          }`}
                        >
                          {selectedDoc.status === "SIGNED"
                            ? "PDF Resmi Bertanda Tangan"
                            : "PDF TTD Parsial (1/2)"}
                        </button>
                      )}
                    </div>

                    {activePreviewUrl && (
                      <a
                        href={activePreviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#710912] hover:underline"
                      >
                        <span>Buka di Tab Baru</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {activePreviewUrl ? (
                    <iframe
                      key={activePreviewUrl}
                      src={activePreviewUrl}
                      title={`Preview ${selectedDoc.title}`}
                      className="w-full h-[56vh] lg:h-[65vh] rounded-2xl border border-[#E2D9C8] bg-[#FAF7F2]"
                    />
                  ) : (
                    <div className="w-full h-[50vh] rounded-2xl border border-dashed border-[#E2D9C8] bg-[#FAF7F2] flex items-center justify-center text-xs text-[#73655D]">
                      Berkas pratinjau PDF belum tersedia.
                    </div>
                  )}
                </div>

                {/* Right Pane: Checkpoint + Metadata + Action Controls */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <EsignCheckpointStepper doc={selectedDoc} />

                  {/* Metadata summary */}
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#73655D]">Pemohon:</span>
                      <span className="font-semibold text-[#0D0D0D] text-right">
                        {selectedDoc.requester.name} ({selectedDoc.requester.role})
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#73655D]">Target TTD:</span>
                      <span className="font-semibold text-[#0D0D0D]">
                        {getTargetLabel(selectedDoc.signerRoleTarget)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#73655D]">Nomor Surat:</span>
                      <span className="font-mono font-bold text-[#710912]">
                        {selectedDoc.documentNumber || "-"}
                      </span>
                    </div>

                    {selectedDoc.signerRoleTarget === "DEKAN_AND_KAPRODI" && (
                      <div className="pt-2 border-t border-[#E2D9C8] space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#73655D] block">
                          Status 2 Tanda Tangan
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          <div
                            className={`p-2 rounded-xl border text-[11px] ${
                              selectedDoc.kaprodiSignedAt
                                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                                : "bg-white border-[#E2D9C8] text-[#544942]"
                            }`}
                          >
                            <div className="font-bold">Kaprodi</div>
                            <div className="truncate text-[10px]">
                              {selectedDoc.kaprodiSignedAt
                                ? `✓ ${selectedDoc.kaprodiSigner?.name || "Selesai"}`
                                : "Menunggu"}
                            </div>
                          </div>
                          <div
                            className={`p-2 rounded-xl border text-[11px] ${
                              selectedDoc.dekanSignedAt
                                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                                : "bg-white border-[#E2D9C8] text-[#544942]"
                            }`}
                          >
                            <div className="font-bold">Dekan</div>
                            <div className="truncate text-[10px]">
                              {selectedDoc.dekanSignedAt
                                ? `✓ ${selectedDoc.dekanSigner?.name || "Selesai"}`
                                : "Menunggu"}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedDoc.signedAt && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#73655D]">Disahkan pada:</span>
                        <span className="font-semibold text-emerald-800">
                          {formatDateTimeId(selectedDoc.signedAt)}
                        </span>
                      </div>
                    )}
                    {selectedDoc.documentHash && (
                      <div className="pt-2 border-t border-[#E2D9C8]">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#73655D] block mb-1">
                          Hash SHA-256
                        </span>
                        <code className="block font-mono text-[10px] text-[#0D0D0D] break-all bg-white p-2 rounded-lg border border-[#E2D9C8]">
                          {selectedDoc.documentHash}
                        </code>
                      </div>
                    )}
                  </div>

                  {/* Admin Verification Form */}
                  {isVerifier &&
                    (selectedDoc.status === "SUBMITTED" ||
                      selectedDoc.status === "REVISION_NEEDED") && (
                      <div className="p-4 rounded-2xl bg-white border-2 border-[#710912]/25 space-y-3 text-xs">
                        <h3 className="font-serif font-bold text-sm text-[#710912]">
                          Panel Verifikasi Admin
                        </h3>

                        <div>
                          <label className="block font-semibold text-[#0D0D0D] mb-1">
                            Nomor Surat Resmi
                          </label>
                          <input
                            type="text"
                            value={verifyDocNumber}
                            onChange={(e) => setVerifyDocNumber(e.target.value)}
                            placeholder="Contoh: 018/FH-UPB/XII/2026"
                            className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:outline-none focus:border-[#710912] focus:bg-white font-mono text-xs"
                          />
                          {selectedDoc.mode === "TEMPLATE_GENERATE" && (
                            <p className="text-[10px] text-[#73655D] mt-1">
                              Draf PDF templat otomatis dibuat ulang dengan Nomor Surat ini saat diteruskan.
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block font-semibold text-[#0D0D0D] mb-1">
                            Catatan (Wajib jika meminta revisi)
                          </label>
                          <textarea
                            rows={2}
                            value={verifyNotes}
                            onChange={(e) => setVerifyNotes(e.target.value)}
                            placeholder="Catatan verifikasi atau alasan revisi berkas..."
                            className="w-full px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] focus:outline-none focus:border-[#710912] focus:bg-white text-xs"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <button
                            type="button"
                            disabled={isVerifying}
                            onClick={() =>
                              handleVerifyAction("APPROVE_TO_SIGNER")
                            }
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Teruskan ke Pimpinan</span>
                          </button>

                          <button
                            type="button"
                            disabled={isVerifying}
                            onClick={() =>
                              handleVerifyAction("REQUEST_REVISION")
                            }
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Minta Revisi</span>
                          </button>
                        </div>
                      </div>
                    )}

                  {/* Signer Action Controls */}
                  {isSigner && selectedDoc.status === "PENDING_SIGNATURE" && (
                    <div className="p-4 rounded-2xl bg-white border-2 border-[#710912]/25 space-y-3 text-xs">
                      <h3 className="font-serif font-bold text-sm text-[#710912]">
                        Otorisasi Tanda Tangan Pimpinan
                      </h3>

                      {selectedDoc.signerRoleTarget === "DEKAN_AND_KAPRODI" && (
                        <div className="space-y-1.5">
                          <span className="block font-semibold text-[#0D0D0D]">
                            Pilih Slot Tanda Tangan yang Disahkan:
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={Boolean(selectedDoc.kaprodiSignedAt)}
                              onClick={() => setSelectedSignerSlot("KAPRODI")}
                              className={`px-3 py-2 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                selectedSignerSlot === "KAPRODI"
                                  ? "bg-[#710912] text-white border-[#710912]"
                                  : "bg-[#FAF7F2] text-[#0D0D0D] border-[#E2D9C8]"
                              }`}
                            >
                              {selectedDoc.kaprodiSignedAt
                                ? "Kaprodi (Sudah TTD)"
                                : "TTD sebagai Kaprodi"}
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(selectedDoc.dekanSignedAt)}
                              onClick={() => setSelectedSignerSlot("DEKAN")}
                              className={`px-3 py-2 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                selectedSignerSlot === "DEKAN"
                                  ? "bg-[#710912] text-white border-[#710912]"
                                  : "bg-[#FAF7F2] text-[#0D0D0D] border-[#E2D9C8]"
                              }`}
                            >
                              {selectedDoc.dekanSignedAt
                                ? "Dekan (Sudah TTD)"
                                : "TTD sebagai Dekan"}
                            </button>
                          </div>
                        </div>
                      )}

                      <p className="text-[11px] text-[#544942] leading-relaxed">
                        Setelah ditandatangani, dokumen akan ditempelkan stempel QR verifikasi dan dihitung hash SHA-256 secara permanen.
                      </p>

                      {!isRejectBoxOpen ? (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <button
                            type="button"
                            onClick={() => setIsPasswordModalOpen(true)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                          >
                            <FileSignature className="w-4 h-4" />
                            <span>Tandatangani Dokumen</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsRejectBoxOpen(true)}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2.5 pt-1">
                          <label className="block font-semibold text-rose-800">
                            Alasan Penolakan *
                          </label>
                          <textarea
                            rows={2}
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Jelaskan alasan penolakan dokumen..."
                            className="w-full px-3 py-2 rounded-xl bg-rose-50/40 border border-rose-200 text-xs focus:outline-none focus:border-rose-500"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isSigning}
                              onClick={handleRejectSubmit}
                              className="flex-1 py-2 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                            >
                              Konfirmasi Tolak
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsRejectBoxOpen(false)}
                              className="px-3.5 py-2 rounded-full border border-[#E2D9C8] text-xs font-semibold cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Signed Links */}
                  {selectedDoc.status === "SIGNED" && (
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5 text-xs">
                      <div className="flex items-center gap-2 font-bold text-emerald-900">
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        <span>Dokumen Sah &amp; Terverifikasi</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedDoc.signedFileUrl && (
                          <a
                            href={selectedDoc.signedFileUrl}
                            download={`${selectedDoc.trackingCode}-signed.pdf`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh PDF Resmi</span>
                          </a>
                        )}
                        <Link
                          href={`/verifikasi/${selectedDoc.verificationToken}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-emerald-300 text-emerald-900 text-[11px] font-semibold hover:bg-emerald-100"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Halaman Verifikasi Publik</span>
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Audit Log Timeline */}
                  <div className="p-4 rounded-2xl bg-white border border-[#E2D9C8]">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0D0D0D] mb-3">
                      <History className="w-3.5 h-3.5 text-[#710912]" />
                      <span>Riwayat Audit Dokumen</span>
                    </div>
                    <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
                      {selectedDoc.logs.map((log) => (
                        <div
                          key={log.id}
                          className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8]/70 text-[11px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#710912]">
                              {log.action}
                            </span>
                            <span className="text-[10px] text-[#73655D]">
                              {formatDateTimeId(log.createdAt)}
                            </span>
                          </div>
                          {log.notes && (
                            <p className="text-[#544942] mt-1">{log.notes}</p>
                          )}
                          {log.actor && (
                            <span className="text-[10px] text-[#73655D] block mt-0.5">
                              Oleh: {log.actor.name} ({log.actor.role})
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL 3: Konfirmasi Kata Sandi Penandatangan */}
      <AnimatePresence>
        {isPasswordModalOpen && selectedDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#E2D9C8] shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#710912]/10 text-[#710912] flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#0D0D0D]">
                      Konfirmasi Tanda Tangan
                    </h3>
                    <p className="text-[11px] text-[#73655D]">
                      Verifikasi kata sandi akun Anda sebelum QR TTE ditempelkan.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="p-1 text-[#73655D] hover:text-[#0D0D0D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] text-xs space-y-1">
                <div className="font-serif font-bold text-[#0D0D0D]">
                  {selectedDoc.title}
                </div>
                <div className="text-[11px] text-[#544942]">
                  Nomor Surat:{" "}
                  <strong className="font-mono">
                    {selectedDoc.documentNumber || "-"}
                  </strong>
                </div>
                {selectedDoc.signerRoleTarget === "DEKAN_AND_KAPRODI" && (
                  <div className="text-[11px] font-semibold text-[#710912]">
                    Slot aktif:{" "}
                    {selectedSignerSlot === "KAPRODI"
                      ? "Ketua Program Studi Ilmu Hukum"
                      : "Dekan Fakultas Hukum"}
                  </div>
                )}
              </div>

              <form onSubmit={handleSignSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="signer-password-confirm"
                    className="block text-xs font-bold text-[#0D0D0D] uppercase tracking-wider mb-1.5"
                  >
                    Kata Sandi Akun ({currentUser.email})
                  </label>
                  <input
                    id="signer-password-confirm"
                    type="password"
                    required
                    autoFocus
                    value={signerPassword}
                    onChange={(e) => setSignerPassword(e.target.value)}
                    placeholder="Masukkan kata sandi Anda"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E2D9C8] text-sm focus:outline-none focus:border-[#710912] focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-[#E2D9C8] text-xs font-semibold text-[#544942] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSigning}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold shadow-xs disabled:opacity-60 cursor-pointer"
                  >
                    <FileSignature className="w-3.5 h-3.5" />
                    <span>
                      {isSigning
                        ? "Menyematkan TTE..."
                        : "Sahkan & Tandatangani"}
                    </span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL 4: Catatan Revisi / Penolakan */}
      <AnimatePresence>
        {notesModalDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#E2D9C8] shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#710912]">
                  <MessageSquareText className="w-5 h-5" />
                  <h3 className="font-serif font-bold text-base text-[#0D0D0D]">
                    Catatan ({notesModalDoc.trackingCode})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setNotesModalDoc(null)}
                  className="p-1 text-[#73655D] hover:text-[#0D0D0D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-xs text-orange-950 leading-relaxed">
                {notesModalDoc.notes}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setNotesModalDoc(null)}
                  className="px-4 py-2 rounded-full bg-[#710912] text-white text-xs font-semibold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
