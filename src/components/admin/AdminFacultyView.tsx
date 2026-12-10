"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Users,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  GraduationCap,
  Award,
  BookOpen,
  Pencil,
  Trash2,
  Camera,
  EyeOff,
  Eye,
  Info,
} from "lucide-react";
import { FacultyItem } from "@/data/initialData";

interface AdminFacultyViewProps {
  faculty: FacultyItem[];
  onToggleFacultyStatus: (id: number) => void;
  onEditFaculty: (faculty: FacultyItem) => void;
  onDeleteFaculty: (id: number) => void;
  onOpenCreateModal: () => void;
}

export function AdminFacultyView({
  faculty,
  onToggleFacultyStatus,
  onEditFaculty,
  onDeleteFaculty,
  onOpenCreateModal,
}: AdminFacultyViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const filteredFaculty = faculty.filter((f) => {
    const matchesFilter =
      filterActive === "ALL" ||
      (filterActive === "ACTIVE" && f.isActive) ||
      (filterActive === "INACTIVE" && !f.isActive);
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.titles.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.nidn || "").includes(searchQuery) ||
      (f.nip || "").includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  const activeCount = faculty.filter((f) => f.isActive).length;

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#73655D] mb-1">
            <Users className="w-4 h-4 text-[#710912]" />
            <span>Total Dewan Pengajar</span>
          </div>
          <div className="font-serif text-3xl font-bold text-[#0D0D0D]">{faculty.length}</div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#73655D] mb-1">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>Aktif Mengajar</span>
          </div>
          <div className="font-serif text-3xl font-bold text-emerald-700">{activeCount}</div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#73655D] mb-1">
            <Award className="w-4 h-4 text-[#C28D39]" />
            <span>Guru Besar (Prof.)</span>
          </div>
          <div className="font-serif text-3xl font-bold text-[#0D0D0D]">
            {faculty.filter((f) => f.name.includes("Prof.")).length}
          </div>
        </div>
      </div>

      {/* Info Banner: Single Source of Truth */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] text-xs text-[#544942]">
        <Info className="w-4 h-4 text-[#710912] shrink-0 mt-0.5" />
        <p>
          Status dan jabatan <strong className="text-[#0D0D0D]">Struktural Hukum</strong> pada periode berjalan disinkronkan secara otomatis dan diatur melalui menu{" "}
          <strong className="text-[#710912]">Struktural &amp; Sejarah</strong>.
        </p>
      </div>

      {/* Filter and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-[#FAF7F2] rounded-full border border-[#E2D9C8] overflow-x-auto">
          <button
            type="button"
            onClick={() => setFilterActive("ALL")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filterActive === "ALL"
                ? "bg-white text-[#0D0D0D] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
            }`}
          >
            Semua ({faculty.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterActive("ACTIVE")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filterActive === "ACTIVE"
                ? "bg-white text-[#0D0D0D] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
            }`}
          >
            Aktif ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterActive("INACTIVE")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filterActive === "INACTIVE"
                ? "bg-white text-[#0D0D0D] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
            }`}
          >
            Non-Aktif ({faculty.length - activeCount})
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9C8F85]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NIP, keahlian..."
              className="pl-8 pr-3 py-1.5 bg-white border border-[#E2D9C8] rounded-full text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none w-52 sm:w-60"
            />
          </div>

          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0D0D0D] hover:bg-[#710912] text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Dosen / Staf</span>
          </button>
        </div>
      </div>

      {/* Faculty Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredFaculty.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onEditFaculty(item)}
                    title="Klik untuk ganti foto atau edit data"
                    className="relative w-14 h-14 rounded-2xl overflow-hidden border border-[#C28D39]/40 bg-[#FAF7F2] shrink-0 group cursor-pointer flex items-center justify-center"
                  >
                    {item.profileImage ? (
                      <Image
                        src={item.profileImage}
                        alt={item.name || item.titles}
                        width={56}
                        height={56}
                        className="object-cover object-top w-full h-full"
                      />
                    ) : (
                      <GraduationCap className="w-6 h-6 text-[#710912]" />
                    )}
                    <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Camera className="w-4 h-4" />
                    </span>
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FAF7F2] text-[#710912] border border-[#E2D9C8]">
                        {item.category === "struktural"
                          ? "Struktural Hukum"
                          : item.category === "staf"
                          ? "Staf & Admin Fakultas"
                          : item.employmentType === "DOSEN_TIDAK_TETAP"
                          ? "Dosen Tidak Tetap"
                          : "Dosen Tetap"}
                      </span>
                      {item.functionalRank && (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white text-[#0D0D0D] border border-[#E2D9C8]">
                          {item.functionalRank}
                        </span>
                      )}
                      {item.academicNote && (
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            item.academicNote === "Doktor"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-emerald-50 text-emerald-800 border-emerald-200"
                          }`}
                        >
                          {item.academicNote}
                        </span>
                      )}
                    </div>
                    <h4 className="font-serif font-bold text-sm text-[#0D0D0D]">
                      {item.name || item.titles}
                    </h4>
                    <p className="text-xs text-[#710912] font-medium">
                      {item.name ? item.titles : "Nama belum diisi"}
                    </p>
                    {(item.nidn || (item.nip && item.nip !== "-" && !item.nip.startsWith("FHUPB-"))) && (
                      <p className="text-[11px] font-mono text-[#73655D] mt-0.5">
                        NIDN / NUPTK: {item.nidn || item.nip}
                      </p>
                    )}
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    item.isActive
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {item.isActive ? "Tampil di Web" : "Disembunyikan"}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] text-xs text-[#544942] mb-4">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#73655D] mb-1">
                  Keahlian Keilmuan
                </div>
                <div>{item.specialization}</div>
              </div>

              {item.bioQuote && (
                <p className="text-xs italic text-[#73655D] line-clamp-2 mb-4">
                  &ldquo;{item.bioQuote}&rdquo;
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-[#FAF7F2] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEditFaculty(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF7F2] hover:bg-[#EFE5D2] text-[#0D0D0D] hover:text-[#710912] border border-[#E2D9C8] text-xs font-semibold transition-colors cursor-pointer"
                  title="Edit profil & ganti foto"
                >
                  <Pencil className="w-3 h-3" />
                  <span>Edit / Foto</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Hapus permanen "${item.name || item.titles}" dari database & display website?`
                      )
                    ) {
                      onDeleteFaculty(item.id);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 text-xs font-semibold transition-colors cursor-pointer"
                  title="Hapus permanen dari database"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleFacultyStatus(item.id)}
                title={
                  item.isActive
                    ? "Sembunyikan dari tampilan website"
                    : "Tampilkan kembali di website"
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  item.isActive
                    ? "bg-[#EFE5D2] text-[#710912] hover:bg-[#E5D3B3]"
                    : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                }`}
              >
                {item.isActive ? (
                  <>
                    <EyeOff className="w-3 h-3" />
                    <span>Sembunyikan</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3" />
                    <span>Tampilkan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
