"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Calendar, Clock, X } from "lucide-react";
import { PostItem } from "@/data/initialData";

export function UpbNewsSection({
  posts,
  className = "bg-white",
}: {
  posts: PostItem[];
  className?: string;
}) {
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);

  const leadPost = posts[0] || null;
  const secondaryPosts = posts.slice(1, 5);

  return (
    <section
      id="berita"
      className={`py-16 lg:py-20 ${className}`}
      aria-label="Warta dan Berita Fakultas Hukum"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Fakultas Hukum UPB Signature Section Header with Vertical Dotted Matrix Accent */}
      <div className="flex items-center justify-between pb-6 mb-10 border-b border-[#E2D9C8]">
        <div className="flex items-center gap-3">
          {/* Signature Dotted Matrix Motif block */}
          <div className="w-5 h-8 dotted-matrix-bg opacity-70" aria-hidden="true" />
          <h2 className="font-serif text-3xl sm:text-4xl text-[#0D0D0D] font-normal tracking-tight">
            Berita
          </h2>
        </div>

        {/* Right Action Link (Direct match to "All News ->" in Desain Referensi) */}
        <Link
          href="/berita"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#710912] hover:text-[#48060B] group transition-colors"
        >
          <span>Semua Berita</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#C28D39]" />
        </Link>
      </div>

      {/* UPB 2-Column Editorial News Grid */}
      {!leadPost ? (
        <div className="border border-[#E2D9C8] bg-[#FAF7F2]/60 p-8 sm:p-10 text-center">
          <p className="font-serif text-lg text-[#0D0D0D] mb-1">
            Belum ada berita yang diterbitkan
          </p>
          <p className="text-xs sm:text-sm text-[#544942]">
            Publikasi berita terbaru Fakultas Hukum Universitas Pelita Bangsa akan tampil di sini.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column (Main Featured Story with Large Image) */}
        {leadPost && (
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 xl:col-span-7 flex flex-col justify-between group cursor-pointer"
            onClick={() => setSelectedPost(leadPost)}
          >
            <div>
              {leadPost.coverImage && (
                <div className="relative aspect-[16/10] w-full overflow-hidden mb-5 bg-[#FAF7F2] border border-[#E2D9C8]">
                  <Image
                    src={leadPost.coverImage}
                    alt={leadPost.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover group-hover:scale-102 transition-transform duration-500"
                    priority
                  />
                </div>
              )}

              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#0D0D0D] group-hover:text-[#710912] transition-colors mb-3 leading-snug">
                {leadPost.title}
              </h3>

              <p className="text-xs sm:text-sm text-[#544942] leading-relaxed mb-4 font-light line-clamp-3">
                {leadPost.excerpt}
              </p>
            </div>

            <div className="pt-2 flex items-center gap-4 text-xs text-[#544942]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#710912]" />
                {leadPost.publishedAt}
              </span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-[#710912]" />
                {leadPost.readTime}
              </span>
              <span className="ml-auto text-xs font-bold uppercase tracking-wider text-[#710912] group-hover:underline">
                Baca Selengkapnya &rarr;
              </span>
            </div>
          </motion.article>
        )}

        {/* Right Column (List of 4 Compact Horizontal News Stories) */}
        <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-start gap-6">
          {secondaryPosts.map((post, idx) => (
            <motion.article
              key={post.id || idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setSelectedPost(post)}
              className="flex items-start gap-4 pb-5 border-b border-[#E2D9C8] last:border-b-0 cursor-pointer group"
            >
              {/* Thumbnail Image on the left (Direct match to Desain Referensi) */}
              <div className="relative w-28 sm:w-32 h-20 shrink-0 overflow-hidden bg-[#FAF7F2] border border-[#E2D9C8]">
                {post.coverImage ? (
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    sizes="130px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-[#FAF7F2] flex items-center justify-center text-[10px] text-[#710912] font-bold">
                    FH UPB
                  </div>
                )}
              </div>

              {/* Story Details on the right */}
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C28D39] block mb-1">
                  {post.category}
                </span>
                <h4 className="font-serif text-sm sm:text-base font-normal text-[#0D0D0D] group-hover:text-[#710912] transition-colors leading-snug line-clamp-2 mb-1">
                  {post.title}
                </h4>
                <div className="flex items-center gap-2 text-[11px] text-[#544942]">
                  <span>{post.publishedAt}</span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
      )}

      {/* Article Detail Modal */}
      <AnimatePresence>
        {selectedPost && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedPost(null)}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white max-w-2xl w-full border border-[#E2D9C8] shadow-2xl p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto z-10"
            >
              <button
                onClick={() => setSelectedPost(null)}
                className="absolute top-6 right-6 p-2 text-[#544942] hover:text-[#0D0D0D] hover:bg-[#FAF7F2] cursor-pointer"
                aria-label="Tutup artikel"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="text-[11px] uppercase tracking-widest text-[#710912] font-bold block mb-2">
                {selectedPost.category} &bull; {selectedPost.publishedAt}
              </span>

              <h3 className="font-serif text-2xl sm:text-3xl text-[#0D0D0D] font-normal mb-4 leading-snug">
                {selectedPost.title}
              </h3>

              {selectedPost.coverImage && (
                <div className="relative aspect-[16/9] w-full mb-6 border border-[#E2D9C8]">
                  <Image
                    src={selectedPost.coverImage}
                    alt={selectedPost.title}
                    fill
                    sizes="640px"
                    className="object-cover"
                  />
                </div>
              )}

              <div
                className="prose prose-stone text-xs sm:text-sm text-[#544942] leading-relaxed space-y-4 font-light"
                dangerouslySetInnerHTML={{ __html: selectedPost.content || selectedPost.excerpt }}
              />

              <div className="mt-8 pt-4 border-t border-[#E2D9C8] flex items-center justify-between">
                <span className="text-xs text-[#544942]">Penulis: <strong className="text-[#0D0D0D]">{selectedPost.author}</strong></span>
                <button
                  onClick={() => setSelectedPost(null)}
                  className="px-6 py-2 bg-[#710912] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#48060B] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </section>
  );
}
