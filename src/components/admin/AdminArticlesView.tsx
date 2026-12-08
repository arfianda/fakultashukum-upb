"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Plus,
  Trash2,
  Clock,
  BookOpen,
  ArrowUpRight,
  Search,
  Pencil,
  Calendar,
  FileEdit,
} from "lucide-react";
import { PostItem } from "@/data/initialData";

interface AdminArticlesViewProps {
  posts: PostItem[];
  publishedThisWeek: number;
  publishedThisMonth: number;
  onDeletePost: (id: number) => void;
  onToggleStatus: (post: PostItem) => void;
}

export function AdminArticlesView({
  posts,
  publishedThisWeek,
  publishedThisMonth,
  onDeletePost,
  onToggleStatus,
}: AdminArticlesViewProps) {
  const [activeFilter, setActiveFilter] = useState<
    "ALL" | "PUBLISHED" | "DRAFT" | "ARCHIVED"
  >("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const publishedCount = posts.filter((p) => p.status === "PUBLISHED").length;
  const draftCount = posts.filter((p) => p.status === "DRAFT").length;

  const filteredPosts = posts.filter((post) => {
    const matchesFilter =
      activeFilter === "ALL" || post.status === activeFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      post.title.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q) ||
      post.author.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top 4 Real Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Naskah */}
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center justify-between text-[#73655D] text-xs font-semibold mb-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#710912]" />
              <span>Total Naskah</span>
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
              {posts.length}
            </span>
            <span className="text-xs text-[#73655D]">
              seluruh artikel &amp; berita
            </span>
          </div>
        </div>

        {/* Metric 2: Publikasi Aktif */}
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center justify-between text-[#73655D] text-xs font-semibold mb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#710912]" />
              <span>Publikasi Aktif</span>
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
              {publishedCount}
            </span>
            <span className="text-xs text-[#73655D]">
              {publishedThisWeek} artikel terbit minggu ini
            </span>
          </div>
        </div>

        {/* Metric 3: Draf Naskah */}
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center justify-between text-[#73655D] text-xs font-semibold mb-2">
            <div className="flex items-center gap-2">
              <FileEdit className="w-4 h-4 text-amber-600" />
              <span>Draf Naskah</span>
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
              {draftCount}
            </span>
            <span className="text-xs text-[#73655D]">Menunggu diterbitkan</span>
          </div>
        </div>

        {/* Metric 4: Terbit Bulan Ini */}
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5">
          <div className="flex items-center justify-between text-[#73655D] text-xs font-semibold mb-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#710912]" />
              <span>Terbit Bulan Ini</span>
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
              {publishedThisMonth}
            </span>
            <span className="text-xs text-[#73655D]">publikasi bulan berjalan</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs and + Add Button Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-[#FAF7F2] rounded-full border border-[#E2D9C8] overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveFilter("ALL")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === "ALL"
                ? "bg-white text-[#0D0D0D] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
            }`}
          >
            Semua ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("PUBLISHED")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === "PUBLISHED"
                ? "bg-white text-[#0D0D0D] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
            }`}
          >
            Publikasi Aktif ({publishedCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("DRAFT")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeFilter === "DRAFT"
                ? "bg-white text-[#0D0D0D] shadow-xs"
                : "text-[#73655D] hover:text-[#0D0D0D]"
            }`}
          >
            Draf Naskah ({draftCount})
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9C8F85]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari naskah artikel..."
              className="pl-8 pr-3 py-1.5 bg-white border border-[#E2D9C8] rounded-full text-xs text-[#0D0D0D] focus:border-[#710912] focus:outline-none w-48 sm:w-56"
            />
          </div>

          <Link
            href="/admin/berita/baru"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0D0D0D] hover:bg-[#710912] text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Tambah Naskah</span>
          </Link>
        </div>
      </div>

      {/* Articles Grid or Empty State */}
      {filteredPosts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center mx-auto text-[#710912]">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-[#0D0D0D]">
              Belum ada naskah berita atau artikel
            </h3>
            <p className="text-xs text-[#73655D] mt-1 max-w-md mx-auto">
              {searchQuery || activeFilter !== "ALL"
                ? "Tidak ditemukan naskah yang sesuai dengan filter atau kata kunci pencarian."
                : "Mulai publikasikan berita fakultas, kajian hukum, atau warta akademik pertama Anda."}
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/admin/berita/baru"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#710912] hover:bg-[#48060B] text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>+ Tambah Naskah</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPosts.map((post) => {
            const isDraft = post.status === "DRAFT";

            return (
              <div
                key={post.id}
                className="bg-white rounded-3xl border border-[#E2D9C8] shadow-[0_2px_16px_rgba(28,27,27,0.03)] p-5 flex flex-col justify-between hover:shadow-[0_8px_24px_rgba(28,27,27,0.06)] transition-all group"
              >
                <div>
                  {/* Top: Icon + Title + Status Pill */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFE5D2] border border-[#EFE5D2] flex items-center justify-center text-[#710912] shrink-0 group-hover:scale-105 transition-transform">
                        <FileText className="w-5 h-5 text-[#710912]" />
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-xs sm:text-sm text-[#0D0D0D] line-clamp-1 group-hover:text-[#710912] transition-colors">
                          {post.title}
                        </h4>
                        <p className="text-[11px] text-[#73655D] mt-0.5 truncate">
                          {post.category} &bull; {post.readTime}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(post)}
                      title="Klik untuk ubah status Terbit / Draf"
                      className="shrink-0 cursor-pointer"
                    >
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isDraft
                            ? "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isDraft ? "bg-amber-500" : "bg-emerald-500"
                          }`}
                        />
                        <span>
                          {isDraft
                            ? "Draf"
                            : post.status === "ARCHIVED"
                            ? "Arsip"
                            : "Aktif"}
                        </span>
                      </span>
                    </button>
                  </div>

                  {/* Publication date meta */}
                  <div className="flex items-center gap-1.5 text-[11px] text-[#73655D] mb-3">
                    <Clock className="w-3.5 h-3.5 text-[#9C8F85]" />
                    <span>{post.publishedAt}</span>
                  </div>

                  {/* Post excerpt */}
                  <p className="text-xs text-[#544942] line-clamp-2 leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                </div>

                {/* Bottom metadata & Action Buttons */}
                <div className="pt-3 border-t border-[#FAF7F2] flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#9C8F85] uppercase tracking-wider font-semibold">
                      Penulis / Sivitas
                    </div>
                    <div className="text-[11px] font-medium text-[#0D0D0D] truncate">
                      {post.author}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      href={`/admin/berita/${post.id}/edit`}
                      className="p-1.5 text-[#544942] hover:text-[#710912] hover:bg-[#FAF7F2] rounded-full transition-colors cursor-pointer"
                      title="Edit berita"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
                      title="Hapus naskah"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <Link
                      href={`/berita/${post.slug}`}
                      target="_blank"
                      className="w-7 h-7 rounded-full bg-[#FAF7F2] hover:bg-[#710912] text-[#544942] hover:text-white flex items-center justify-center transition-colors"
                      title="Buka publikasi lengkap"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
