"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Check,
  Clock,
  FileSignature,
  RotateCcw,
  ShieldCheck,
  XCircle,
  Send,
  FileCheck2,
} from "lucide-react";
import type { SerializedEsignRequest } from "@/lib/esign-queries";

interface EsignCheckpointStepperProps {
  doc: SerializedEsignRequest;
  compact?: boolean;
}

type StepState = "completed" | "active" | "warning" | "rejected" | "pending";

interface CheckpointStep {
  key: string;
  label: string;
  sublabel: string;
  state: StepState;
  icon: React.ComponentType<{ className?: string }>;
}

function buildSteps(doc: SerializedEsignRequest): CheckpointStep[] {
  const isVerifiedPast =
    doc.status === "PENDING_SIGNATURE" ||
    doc.status === "SIGNED" ||
    (doc.status === "REJECTED" && Boolean(doc.verifiedById));

  const verifyStep: CheckpointStep = {
    key: "verify",
    label: "Verifikasi Admin",
    sublabel:
      doc.status === "REVISION_NEEDED"
        ? "Perlu Revisi"
        : isVerifiedPast
        ? doc.documentNumber
          ? `No. ${doc.documentNumber}`
          : "Terverifikasi"
        : "Menunggu Admin",
    state:
      doc.status === "REVISION_NEEDED"
        ? "warning"
        : isVerifiedPast
        ? "completed"
        : "active",
    icon:
      doc.status === "REVISION_NEEDED"
        ? RotateCcw
        : isVerifiedPast
        ? FileCheck2
        : Clock,
  };

  const signatureSteps: CheckpointStep[] = [];

  if (doc.signerRoleTarget === "DEKAN_AND_KAPRODI") {
    const kaprodiDone = Boolean(doc.kaprodiSignedAt);
    const dekanDone = Boolean(doc.dekanSignedAt);

    signatureSteps.push({
      key: "kaprodi",
      label: "TTD Kaprodi",
      sublabel: kaprodiDone
        ? doc.kaprodiSigner?.name || "Selesai"
        : doc.status === "REJECTED"
        ? "Ditolak"
        : doc.status === "PENDING_SIGNATURE"
        ? "Menunggu"
        : "Antrean",
      state: kaprodiDone
        ? "completed"
        : doc.status === "REJECTED"
        ? "rejected"
        : doc.status === "PENDING_SIGNATURE"
        ? "active"
        : "pending",
      icon: kaprodiDone
        ? Check
        : doc.status === "REJECTED"
        ? XCircle
        : FileSignature,
    });

    signatureSteps.push({
      key: "dekan",
      label: "TTD Dekan",
      sublabel: dekanDone
        ? doc.dekanSigner?.name || "Selesai"
        : doc.status === "REJECTED"
        ? "Ditolak"
        : doc.status === "PENDING_SIGNATURE"
        ? "Menunggu"
        : "Antrean",
      state: dekanDone
        ? "completed"
        : doc.status === "REJECTED"
        ? "rejected"
        : doc.status === "PENDING_SIGNATURE"
        ? "active"
        : "pending",
      icon: dekanDone
        ? Check
        : doc.status === "REJECTED"
        ? XCircle
        : FileSignature,
    });
  } else {
    const targetLabel =
      doc.signerRoleTarget === "KAPRODI" ? "TTD Kaprodi" : "TTD Dekan";
    const signDone = doc.status === "SIGNED";

    signatureSteps.push({
      key: "sign",
      label: targetLabel,
      sublabel: signDone
        ? doc.signer?.name ||
          doc.dekanSigner?.name ||
          doc.kaprodiSigner?.name ||
          "Selesai"
        : doc.status === "REJECTED"
        ? "Ditolak"
        : doc.status === "PENDING_SIGNATURE"
        ? "Menunggu TTD"
        : "Antrean",
      state: signDone
        ? "completed"
        : doc.status === "REJECTED"
        ? "rejected"
        : doc.status === "PENDING_SIGNATURE"
        ? "active"
        : "pending",
      icon: signDone
        ? Check
        : doc.status === "REJECTED"
        ? XCircle
        : FileSignature,
    });
  }

  const finalStep: CheckpointStep = {
    key: "done",
    label: doc.status === "REJECTED" ? "Ditolak" : "Sah & QR",
    sublabel:
      doc.status === "SIGNED"
        ? "Siap Unduh"
        : doc.status === "REJECTED"
        ? "Dibatalkan"
        : "Belum Sah",
    state:
      doc.status === "SIGNED"
        ? "completed"
        : doc.status === "REJECTED"
        ? "rejected"
        : "pending",
    icon: doc.status === "REJECTED" ? XCircle : ShieldCheck,
  };

  return [
    {
      key: "submit",
      label: "Diajukan",
      sublabel: doc.requester.name,
      state: "completed",
      icon: Send,
    },
    verifyStep,
    ...signatureSteps,
    finalStep,
  ];
}

export function EsignCheckpointStepper({
  doc,
  compact = false,
}: EsignCheckpointStepperProps) {
  const steps = buildSteps(doc);
  const totalSegments = Math.max(1, steps.length - 1);

  // Calculate continuous progress percentage across the horizontal line
  let completedWeight = 0;
  for (let i = 1; i < steps.length; i++) {
    const s = steps[i].state;
    if (s === "completed") {
      completedWeight += 1;
    } else if (s === "active" || s === "warning") {
      completedWeight += 0.45;
    }
  }
  const progressPercent = Math.min(
    100,
    Math.max(8, Math.round((completedWeight / totalSegments) * 100))
  );

  const isRejected = doc.status === "REJECTED";
  const isSigned = doc.status === "SIGNED";

  return (
    <div
      className={`w-full ${
        compact
          ? "px-3 py-2.5 rounded-2xl bg-[#FAF7F2]/80 border border-[#E2D9C8]/80"
          : "p-4 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#73655D]">
          Progres Checkpoint Surat
        </span>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            isSigned
              ? "bg-emerald-100 text-emerald-800"
              : isRejected
              ? "bg-rose-100 text-rose-800"
              : doc.status === "REVISION_NEEDED"
              ? "bg-orange-100 text-orange-800"
              : "bg-[#EFE5D2] text-[#710912]"
          }`}
        >
          {isSigned
            ? "100% Selesai"
            : isRejected
            ? "Dihentikan"
            : `${progressPercent}% Diproses`}
        </span>
      </div>

      <div className="relative">
        {/* Background Horizontal Track */}
        <div
          className="absolute top-3.5 left-5 right-5 h-1 rounded-full bg-[#E2D9C8] overflow-hidden"
          aria-hidden="true"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={`h-full rounded-full ${
              isRejected
                ? "bg-rose-500"
                : isSigned
                ? "bg-emerald-600"
                : "bg-gradient-to-r from-[#710912] to-[#C28D39]"
            }`}
          />
        </div>

        {/* Checkpoint Nodes */}
        <div
          className="relative grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
          }}
        >
          {steps.map((step) => {
            const Icon = step.icon;
            const nodeStyle =
              step.state === "completed"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                : step.state === "active"
                ? "bg-[#710912] text-white border-[#710912] ring-4 ring-[#710912]/15"
                : step.state === "warning"
                ? "bg-orange-500 text-white border-orange-500 ring-4 ring-orange-500/15"
                : step.state === "rejected"
                ? "bg-rose-600 text-white border-rose-600"
                : "bg-white text-[#9C8F85] border-[#E2D9C8]";

            return (
              <div
                key={step.key}
                className="flex flex-col items-center text-center min-w-0 px-0.5"
              >
                <div className="relative">
                  {step.state === "active" && (
                    <span className="absolute inset-0 rounded-full bg-[#710912]/30 animate-ping" />
                  )}
                  <div
                    className={`relative w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${nodeStyle}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <span
                  className={`mt-1.5 text-[10px] font-bold leading-tight truncate max-w-full ${
                    step.state === "pending"
                      ? "text-[#9C8F85]"
                      : step.state === "rejected"
                      ? "text-rose-800"
                      : step.state === "warning"
                      ? "text-orange-800"
                      : "text-[#0D0D0D]"
                  }`}
                >
                  {step.label}
                </span>
                {!compact && (
                  <span className="text-[9px] text-[#73655D] truncate max-w-full mt-0.5">
                    {step.sublabel}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
