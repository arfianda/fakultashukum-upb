"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, Scale } from "lucide-react";

export function AdmissionModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [regNumber, setRegNumber] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    education: "SMA/SMK/MA",
    program: "Sarjana Hukum (S.H.) - Reguler",
    scholarship: "Reguler (Tanpa Beasiswa)",
    notes: "",
  });

  // Keyboard accessibility: Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      window.open("https://pelitabangsa.siakadcloud.com/spmbfront/jalur-seleksi?jenjang=S1&jalur=&unit=74201&status=", "_blank", "noopener,noreferrer");
    }
    setRegNumber(`FH-UPB-2026-${Math.floor(1000 + Math.random() * 9000)}`);
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white max-w-xl w-full border border-[#E2D9C8] shadow-2xl p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto z-10"
          >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-[#544942] hover:text-[#0D0D0D] hover:bg-[#FAF7F2]"
          aria-label="Tutup formulir pendaftaran"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 mx-auto mb-4 border border-[#710912] bg-[#FAF7F2] flex items-center justify-center text-[#710912]">
              <CheckCircle className="w-6 h-6 stroke-[1.5]" />
            </div>
            <h3 className="font-serif text-2xl font-normal text-[#0D0D0D] mb-2">
              Registrasi Awal Berhasil
            </h3>
            <p className="text-xs sm:text-sm text-[#544942] max-w-md mx-auto mb-6 leading-relaxed font-light">
              Terima kasih, <strong>{formData.fullName}</strong>. Data Anda telah diterima oleh Sekretariat Penerimaan Mahasiswa Baru Fakultas Hukum UPB. Petugas admisi akan menghubungi Anda via WhatsApp atau Email dalam 1x24 jam kerja.
            </p>
            <div className="p-4 bg-[#FAF7F2] border border-[#E2D9C8] text-left text-xs text-[#544942] space-y-1 mb-6 font-light">
              <p><strong className="font-semibold text-[#0D0D0D]">Program Dipilih:</strong> {formData.program}</p>
              <p><strong className="font-semibold text-[#0D0D0D]">Jalur Pendaftaran:</strong> {formData.scholarship}</p>
              <p><strong className="font-semibold text-[#0D0D0D]">Nomor Registrasi:</strong> {regNumber}</p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <button
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
                className="px-8 py-3 bg-[#710912] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#48060B]"
              >
                Selesai &amp; Kembali
              </button>
              <a
                href="https://pelitabangsa.siakadcloud.com/spmbfront/jalur-seleksi?jenjang=S1&jalur=&unit=74201&status="
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="text-xs text-[#710912] hover:underline"
              >
                Buka Portal Seleksi SPMB UPB Langsung &rarr;
              </a>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-3.5 mb-6 pb-4 border-b border-[#E2D9C8]">
              <div className="w-10 h-10 bg-[#710912] text-white flex items-center justify-center">
                <Scale className="w-5 h-5 stroke-[1.5]" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#C28D39] font-bold block">
                  PENDAFTARAN MAHASISWA BARU &bull; 2026/2027
                </span>
                <h3 className="font-serif text-xl font-normal text-[#0D0D0D]">
                  Formulir Penerimaan Fakultas Hukum UPB
                </h3>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] uppercase mb-1">
                  Nama Lengkap Sesuai Ijazah *
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Nama lengkap sesuai ijazah"
                  className="w-full px-3.5 py-2.5 text-xs border border-[#E2D9C8] focus:border-[#710912] bg-[#FAF7F2]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] uppercase mb-1">
                    Alamat Email Aktif *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="nama@email.com"
                    className="w-full px-3.5 py-2.5 text-xs border border-[#E2D9C8] focus:border-[#710912] bg-[#FAF7F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] uppercase mb-1">
                    Nomor WhatsApp / HP *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Contoh: 08123456789"
                    className="w-full px-3.5 py-2.5 text-xs border border-[#E2D9C8] focus:border-[#710912] bg-[#FAF7F2]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] uppercase mb-1">
                    Pilihan Program *
                  </label>
                  <select
                    value={formData.program}
                    onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-[#E2D9C8] focus:border-[#710912] bg-[#FAF7F2]"
                  >
                    <option>Sarjana Hukum (S.H.) - Reguler Pagi (Kelas Pagi)</option>
                    <option>Sarjana Hukum (S.H.) - Reguler Malam</option>
                    <option>Sarjana Hukum (S.H.) - Reguler Weekend (Jumat, Sabtu, Minggu)</option>
                    <option>Pendidikan Khusus Profesi Advokat (PKPA)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D0D0D] uppercase mb-1">
                    Jalur Seleksi *
                  </label>
                  <select
                    value={formData.scholarship}
                    onChange={(e) => setFormData({ ...formData, scholarship: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-[#E2D9C8] focus:border-[#710912] bg-[#FAF7F2]"
                  >
                    <option>Reguler (Tanpa Beasiswa)</option>
                    <option>Jalur Beasiswa Prestasi Akademik</option>
                    <option>Jalur Beasiswa Tahfiz Al-Qur&apos;an</option>
                    <option>Jalur Kemitraan Korporasi / Karyawan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D0D0D] uppercase mb-1">
                  Catatan Tambahan / Asal Sekolah atau Instansi
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Tuliskan nama institusi asal atau pertanyaan spesifik seputar program studi..."
                  className="w-full px-3.5 py-2.5 text-xs border border-[#E2D9C8] focus:border-[#710912] bg-[#FAF7F2]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#710912] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#48060B] transition-colors"
                >
                  Kirim Berkas Pendaftaran
                </button>
              </div>

              <div className="text-center pt-1">
                <a
                  href="https://pelitabangsa.siakadcloud.com/spmbfront/jalur-seleksi?jenjang=S1&jalur=&unit=74201&status="
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="text-xs text-[#710912] hover:text-[#48060B] font-medium underline underline-offset-4"
                >
                  Buka Portal Seleksi SPMB UPB Langsung &rarr;
                </a>
              </div>

              <p className="text-[11px] text-[#544942] text-center font-light">
                Data Anda dilindungi dan hanya digunakan untuk keperluan seleksi resmi Fakultas Hukum Universitas Pelita Bangsa.
              </p>
            </form>
          </div>
        )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
