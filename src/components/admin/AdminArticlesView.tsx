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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-[#E2D9C8] p-5">
          <div className="flex items-center gap-2 text-[#5C5854] text-xs font-semibold mb-2">
            <FileText className="w-4 h-4 text-[#710912]" />
            <span>Total Naskah</span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
              {posts.length}
            </span>
            <span className="text-xs text-[#5C5854]">artikel &amp; berita</span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2D9C8] p-5">
          <div className="flex items-center gap-2 text-[#5C5854] text-xs font-semibold mb-2">
            <BookOpen className="w-4 h-4 text-[#710912]" />
            <span>Publikasi Aktif</span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
              {publishedCount}
            </span>
            <span className="text-xs text-[#5C5854]">
              {publishedThisWeek} terbit 7 hari terakhir
            </span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2D9C8] p-5">
          <div className="flex items-center gap-2 text-[#5C5854] text-xs font-semibold mb-2">
            <FileEdit className="w-4 h-4 text-amber-700" />
            <span>Draf Naskah</span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
              {draftCount}
            </span>
            <span className="text-xs text-[#5C5854]">Menunggu diterbitkan</span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2D9C8] p-5">
          <div className="flex items-center gap-2 text-[#5C5854] text-xs font-semibold mb-2">
            <Calendar className="w-4 h-4 text-[#710912]" />
            <span>Terbit Bulan Ini</span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-[#0D0D0D]">
              {publishedThisMonth}
            </span>
            <span className="text-xs text-[#5C5854]">bulan berjalan</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#FAF7F2] rounded-md border border-[#E2D9C8] overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveFilter("ALL")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === "ALL"
                ? "bg-white text-[#0D0D0D] border border-[#E2D9C8]"
                : "text-[#5C5854] hover:text-[#0D0D0D]"
            }`}
          >
            Semua ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("PUBLISHED")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === "PUBLISHED"
                ? "bg-white text-[#0D0D0D] border border-[#E2D9C8]"
                : "text-[#5C5854] hover:text-[#0D0D0D]"
            }`}
          >
            Publikasi Aktif ({publishedCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("DRAFT")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeFilter === "DRAFT"
                ? "bg-white text-[#0D0D0D] border border-[#E2D9C8]"
                : "text-[#5C5854] hover:text-[#0D0D0D]"
            }`}
          >
            Draf Naskah ({draftCount})
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#73655D]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari naskah artikel..."
              className="pl-8 pr-3 py-2 bg-white border border-[#E2D9C8] rounded-md text-xs text-[#0D0D0D] focus:border-[#710912] w-48 sm:w-56"
            />
          </div>

          <Link
            href="/admin/berita/baru"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Naskah</span>
          </Link>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="bg-white rounded-lg border border-[#E2D9C8] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center mx-auto text-[#710912]">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-[#0D0D0D]">
              Belum ada naskah berita atau artikel
            </h3>
            <p className="text-xs text-[#5C5854] mt-1 max-w-md mx-auto">
              {searchQuery || activeFilter !== "ALL"
                ? "Tidak ditemukan naskah yang sesuai dengan filter atau kata kunci pencarian."
                : "Mulai publikasikan berita fakultas, kajian hukum, atau warta akademik pertama Anda."}
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/admin/berita/baru"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#710912] hover:bg-[#570000] text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Naskah</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPosts.map((post) => {
            const isDraft = post.status === "DRAFT";

            return (
              <div
                key={post.id}
                className="bg-white rounded-lg border border-[#E2D9C8] hover:border-[#710912]/50 p-5 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-[#FAF7F2] border border-[#E2D9C8] flex items-center justify-center text-[#710912] shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-xs sm:text-sm text-[#0D0D0D] line-clamp-1">
                          {post.title}
                        </h4>
                        <p className="text-[11px] text-[#5C5854] mt-0.5 truncate">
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
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                          isDraft
                            ? "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                        }`}
                      >
                        {isDraft
                          ? "Draf"
                          : post.status === "ARCHIVED"
                          ? "Arsip"
                          : "Aktif"}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-[#5C5854] mb-3">
                    <Clock className="w-3.5 h-3.5 text-[#73655D]" />
                    <span>{post.publishedAt}</span>
                  </div>

                  <p className="text-xs text-[#544942] line-clamp-2 leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2D9C8] flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#5C5854] uppercase tracking-wider font-semibold">
                      Penulis
                    </div>
                    <div className="text-[11px] font-medium text-[#0D0D0D] truncate">
                      {post.author}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      href={`/admin/berita/${post.id}/edit`}
                      aria-label={`Edit ${post.title}`}
                      className="p-2 text-[#544942] hover:text-[#710912] hover:bg-[#FAF7F2] rounded-md transition-colors cursor-pointer"
                      title="Edit berita"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      aria-label={`Hapus ${post.title}`}
                      className="p-2 text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                      title="Hapus naskah"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <Link
                      href={`/berita/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Buka ${post.title}`}
                      className="p-2 rounded-md bg-[#FAF7F2] hover:bg-[#710912] text-[#544942] hover:text-white transition-colors"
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
