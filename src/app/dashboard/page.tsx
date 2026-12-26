import React from "react";
import Link from "next/link";
import { requireAuthenticatedUser, ROLE_LABELS } from "@/lib/rbac";
import { KeyRound, User, LayoutDashboard, FileSignature } from "lucide-react";

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  const roleLabel = ROLE_LABELS[user.role] || user.role;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-[#E2D9C8] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2D9C8]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center text-[#710912] shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#710912] block mb-1">
                {roleLabel}
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
                {user.name}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Buka Dashboard</span>
            </Link>
            <Link
              href="/admin/esign"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-[#E2D9C8] hover:border-[#710912] text-[#0D0D0D] text-xs font-semibold transition-colors"
            >
              <FileSignature className="w-4 h-4 text-[#710912]" />
              <span>Layanan E-Sign</span>
            </Link>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 text-xs">
          <div className="p-4 rounded-md bg-[#FAF7F2] border border-[#E2D9C8]">
            <dt className="text-[#5C5854] uppercase tracking-wider font-semibold mb-1">
              Email Institusi
            </dt>
            <dd className="font-semibold text-sm text-[#0D0D0D] break-all">
              {user.email}
            </dd>
          </div>

          <div className="p-4 rounded-md bg-[#FAF7F2] border border-[#E2D9C8]">
            <dt className="text-[#5C5854] uppercase tracking-wider font-semibold mb-1">
              Nomor Induk (NIM / NIDN / NIP)
            </dt>
            <dd className="font-mono font-bold text-sm text-[#0D0D0D]">
              {user.identifier || "-"}
            </dd>
          </div>
        </dl>

        <div className="mt-6 pt-5 border-t border-[#E2D9C8] flex items-center justify-between gap-4">
          <span className="text-xs text-[#5C5854]">
            Kelola keamanan kata sandi akun Anda secara berkala.
          </span>
          <Link
            href="/dashboard/ganti-password"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#E2D9C8] hover:border-[#710912] text-xs font-semibold text-[#0D0D0D] transition-colors shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#710912]" />
            <span>Perbarui Kata Sandi</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
