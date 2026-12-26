import React from "react";
import Link from "next/link";
import { requireRole, ROLE_LABELS } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { LayoutDashboard } from "lucide-react";

export default async function LabDashboardPage() {
  const user = await requireRole("KEPALA_LAB", "ADMIN", "SUPER_ADMIN");
  const labs = await prisma.lab.findMany({
    orderBy: { id: "asc" },
  });

  return (
    <div className="bg-white rounded-lg border border-[#E2D9C8] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#710912] block mb-1">
            {ROLE_LABELS[user.role]}
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
            Laboratorium Hukum FH UPB
          </h1>
          <p className="text-sm text-[#544942] mt-1 leading-relaxed">
            Daftar unit laboratorium aktif di Fakultas Hukum Universitas Pelita Bangsa.
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors shrink-0"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Buka Dashboard</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {labs.map((lab) => (
          <div
            key={lab.id}
            className="p-4 rounded-md bg-[#FAF7F2] border border-[#E2D9C8]"
          >
            <h2 className="font-serif font-bold text-base text-[#0D0D0D] mb-1">
              {lab.name}
            </h2>
            <p className="text-xs text-[#544942] leading-relaxed">
              {lab.description || "Unit laboratorium aktif Fakultas Hukum UPB."}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
