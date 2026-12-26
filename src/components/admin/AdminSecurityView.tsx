"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Lock, History } from "lucide-react";

export function AdminSecurityView() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-[#E2D9C8] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5C5854] mb-1">
            <ShieldCheck className="w-4 h-4 text-[#710912]" />
            <span>Sanitasi Konten</span>
          </div>
          <div className="font-serif text-xl font-bold text-[#0D0D0D]">
            DOMPurify Server-Side
          </div>
          <p className="text-xs text-[#5C5854] mt-1">
            Input HTML dari editor artikel disanitasi sebelum disimpan dan ditampilkan.
          </p>
        </div>

        <div className="bg-white rounded-lg border border-[#E2D9C8] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5C5854] mb-1">
            <Lock className="w-4 h-4 text-[#710912]" />
            <span>Kontrol Akses</span>
          </div>
          <div className="font-serif text-xl font-bold text-[#0D0D0D]">
            Berbasis Peran (RBAC)
          </div>
          <p className="text-xs text-[#5C5854] mt-1">
            Aksi admin dan persetujuan dokumen dibatasi sesuai peran pengguna aktif.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-[#E2D9C8] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-serif font-bold text-base text-[#0D0D0D]">
            Log Audit Database
          </h3>
          <p className="text-xs text-[#5C5854] mt-1">
            Seluruh rekam jejak autentikasi, perubahan peran, dan aktivitas sistem dicatat langsung pada tabel audit database.
          </p>
        </div>

        <Link
          href="/admin/audit"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors shrink-0"
        >
          <History className="w-4 h-4" />
          <span>Buka Log Audit</span>
        </Link>
      </div>
    </div>
  );
}
