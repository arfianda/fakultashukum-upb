"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, Link2 } from "lucide-react";

interface CoverImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  onError?: (message: string) => void;
}

export function CoverImageUpload({
  value,
  onChange,
  onError,
}: CoverImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/posts/upload", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();

      if (result.success && result.url) {
        onChange(result.url);
      } else {
        onError?.(result.error || "Gagal mengunggah gambar sampul.");
      }
    } catch {
      onError?.("Terjadi kendala saat mengunggah gambar.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void uploadFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="space-y-2.5">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#E4E1DB] bg-[#F6F5F2]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Pratinjau gambar sampul"
              className="h-full w-full object-cover"
            />
            {isUploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D6D2C9] bg-white px-3 py-1.5 text-xs font-semibold text-[#181A18] transition-colors hover:border-[#890C25] hover:text-[#890C25] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Ganti</span>
            </button>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => onChange("")}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isUploading) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex aspect-video w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition-colors ${
            isDragging
              ? "border-[#890C25] bg-[#890C25]/5"
              : "border-[#D6D2C9] bg-[#F6F5F2]/70 hover:border-[#890C25]/60 hover:bg-[#F6F5F2]"
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 className="mb-2 h-7 w-7 animate-spin text-[#890C25]" />
              <span className="text-xs font-semibold text-[#181A18]">
                Mengunggah gambar...
              </span>
            </>
          ) : (
            <>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#890C25] shadow-2xs border border-[#E4E1DB]">
                <ImagePlus className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-[#181A18]">
                Klik atau tarik gambar sampul ke sini
              </p>
              <p className="mt-1 text-[11px] text-[#544942]">
                JPG, PNG, atau WEBP (maks. 5 MB)
              </p>
            </>
          )}
        </div>
      )}

      <div>
        <button
          type="button"
          onClick={() => setShowUrlInput((prev) => !prev)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#544942] hover:text-[#890C25] transition-colors cursor-pointer"
        >
          <Link2 className="h-3 w-3" />
          <span>{showUrlInput ? "Sembunyikan input URL" : "atau masukkan URL gambar"}</span>
        </button>

        {showUrlInput && (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/berita/seminar-hukum.jpg atau https://..."
            className="mt-2 w-full rounded-lg border border-[#D6D2C9] bg-[#F6F5F2] px-3 py-2 text-xs text-[#181A18] focus:border-[#890C25] focus:bg-white focus:outline-none"
          />
        )}
      </div>
    </div>
  );
}
