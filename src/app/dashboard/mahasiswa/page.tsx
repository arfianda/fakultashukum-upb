import React from "react";
import Link from "next/link";
import { requireRole, ROLE_LABELS } from "@/lib/rbac";
import { LayoutDashboard, FileSignature } from "lucide-react";

export default async function MahasiswaDashboardPage() {
  const user = await requireRole("MAHASISWA", "SUPER_ADMIN");

  return (
    <div className="bg-white rounded-lg border border-[#E2D9C8] p-6 sm:p-8 space-y-4">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#710912] block mb-1">
          {ROLE_LABELS[user.role]}
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
          Ruang Mahasiswa FH UPB
        </h1>
        <p className="text-sm text-[#544942] mt-2 leading-relaxed">
          Halo, <strong>{user.name}</strong> (NIM:{" "}
          <code>{user.identifier || "-"}</code>). Pantau jadwal Lab Peradilan Semu dan ajukan surat melalui layanan E-Sign.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Buka Dashboard</span>
        </Link>
        <Link
          href="/admin/esign"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#E2D9C8] hover:border-[#710912] text-[#0D0D0D] text-xs font-semibold transition-colors"
        >
          <FileSignature className="w-4 h-4 text-[#710912]" />
          <span>Ajukan E-Sign</span>
        </Link>
      </div>
    </div>
  );
}
