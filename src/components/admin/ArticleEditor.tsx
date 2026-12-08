"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DOMPurify from "isomorphic-dompurify";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import UnderlineExtension from "@tiptap/extension-underline";
import PlaceholderExtension from "@tiptap/extension-placeholder";
import TextAlignExtension from "@tiptap/extension-text-align";
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  Link2,
  Image as ImageIcon,
  Undo2,
  Redo2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Upload,
  X,
  Send,
  FileEdit,
} from "lucide-react";
import { CoverImageUpload } from "@/components/admin/CoverImageUpload";

export type PostStatusType = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface EditablePostData {
  id: number;
  title: string;
  slug: string;
  content: string;
  coverImage: string | null;
  status: PostStatusType;
  category?: string;
}

interface ArticleEditorProps {
  mode: "create" | "edit";
  initialPost?: EditablePostData;
  authorName?: string;
}

const CATEGORIES = [
  "Berita Fakultas",
  "Kajian Yuridis",
  "Seminar Nasional",
  "Diskusi Hukum & Advokasi",
  "Warta Kampus",
  "Yurisprudensi & Konstitusi",
  "Hukum Bisnis & Teknologi",
  "Prestasi Mahasiswa",
  "Jurnal & Publikasi Ilmiah",
];

export function ArticleEditor({
  mode,
  initialPost,
  authorName = "Administrator Fakultas",
}: ArticleEditorProps) {
  const router = useRouter();
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const inlineImageInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [category, setCategory] = useState(
    initialPost?.category ?? "Berita Fakultas"
  );
  const [status, setStatus] = useState<PostStatusType>(
    initialPost?.status ?? "DRAFT"
  );
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage ?? "");
  const [isDirty, setIsDirty] = useState(false);

  const [submittingAction, setSubmittingAction] = useState<
    "draft" | "publish" | null
  >(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Inline popovers for Link & Image insertion
  const [activePopover, setActivePopover] = useState<"link" | "image" | null>(
    null
  );
  const [linkUrl, setLinkUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploadingInlineImage, setIsUploadingInlineImage] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),
      UnderlineExtension,
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class:
            "text-[#890C25] underline underline-offset-2 hover:text-[#6B081B]",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class:
            "rounded-xl max-w-full h-auto my-6 border border-[#E4E1DB] shadow-2xs",
        },
      }),
      PlaceholderExtension.configure({
        placeholder:
          "Mulai tuliskan isi berita, telaah hukum, atau analisis di sini...",
      }),
      TextAlignExtension.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: initialPost?.content ?? "",
    editorProps: {
      attributes: {
        class:
          "prose prose-lg max-w-none min-h-[60vh] focus:outline-none text-[#181A18] prose-headings:font-serif prose-headings:text-[#48060B] prose-headings:font-bold prose-p:leading-relaxed prose-a:text-[#890C25] prose-blockquote:border-l-4 prose-blockquote:border-[#890C25] prose-blockquote:bg-[#FAF7F2] prose-blockquote:py-2 prose-blockquote:px-5 prose-blockquote:italic prose-blockquote:text-[#48060B] prose-blockquote:font-serif prose-strong:text-[#181A18]",
      },
    },
    onUpdate: () => {
      setIsDirty(true);
    },
  });

  // Auto-resize title textarea
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [title]);

  const openLinkPopover = () => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    setLinkUrl(previousUrl || "");
    setActivePopover((prev) => (prev === "link" ? null : "link"));
  };

  const applyLink = () => {
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setActivePopover(null);
      return;
    }
    const normalized =
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("/")
        ? trimmed
        : `https://${trimmed}`;

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: normalized })
      .run();
    setActivePopover(null);
    setLinkUrl("");
  };

  const insertImageByUrl = () => {
    if (!editor) return;
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    editor.chain().focus().setImage({ src: trimmed }).run();
    setImageUrl("");
    setActivePopover(null);
  };

  const handleInlineImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editor) return;

    setIsUploadingInlineImage(true);
    setErrorMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/posts/upload", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (result.success && result.url) {
        editor.chain().focus().setImage({ src: result.url }).run();
        setActivePopover(null);
      } else {
        setErrorMessage(result.error || "Gagal mengunggah gambar ke naskah.");
      }
    } catch {
      setErrorMessage("Terjadi kendala saat mengunggah gambar.");
    } finally {
      setIsUploadingInlineImage(false);
    }
  };

  const handleSave = async (targetStatus: PostStatusType) => {
    if (!editor) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      setErrorMessage("Judul berita minimal 3 karakter.");
      titleRef.current?.focus();
      return;
    }

    const rawHtml = editor.getHTML();
    const cleanHtml = DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS: [
        "p",
        "br",
        "b",
        "i",
        "u",
        "em",
        "strong",
        "a",
        "ul",
        "ol",
        "li",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "blockquote",
        "table",
        "thead",
        "tbody",
        "tr",
        "th",
        "td",
        "span",
        "hr",
        "img",
      ],
      ALLOWED_ATTR: [
        "href",
        "target",
        "rel",
        "src",
        "alt",
        "title",
        "class",
        "style",
      ],
    });

    const plainText = cleanHtml.replace(/<[^>]+>/g, " ").trim();
    if (plainText.length < 10) {
      setErrorMessage("Isi berita minimal 10 karakter.");
      editor.commands.focus();
      return;
    }

    setSubmittingAction(targetStatus === "DRAFT" ? "draft" : "publish");
    try {
      const url =
        mode === "edit" && initialPost
          ? `/api/admin/posts/${initialPost.id}`
          : "/api/admin/posts";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          content: cleanHtml,
          coverImage: coverImage.trim() || undefined,
          status: targetStatus,
        }),
      });

      const result = await res.json();
      if (!result.success) {
        setErrorMessage(result.error || "Gagal menyimpan berita.");
        setSubmittingAction(null);
        return;
      }

      setStatus(targetStatus);
      setIsDirty(false);
      setSuccessMessage(
        targetStatus === "DRAFT"
          ? "Naskah disimpan sebagai Draft."
          : "Berita berhasil dipublikasikan!"
      );

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Terjadi kendala jaringan saat menyimpan berita.");
      setSubmittingAction(null);
    }
  };

  const statusBadge = () => {
    if (isDirty) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          <span>Belum Disimpan</span>
        </span>
      );
    }
    if (status === "PUBLISHED") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Terbit</span>
        </span>
      );
    }
    if (status === "ARCHIVED") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D2C9] bg-[#F6F5F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#544942]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#544942]" />
          <span>Diarsipkan</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D2C9] bg-[#F6F5F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#544942]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#9C8F85]" />
        <span>Draft</span>
      </span>
    );
  };

  const toolbarBtnClass = (active = false) =>
    `inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-colors cursor-pointer ${
      active
        ? "bg-[#890C25]/12 text-[#890C25] ring-1 ring-[#890C25]/25"
        : "text-[#544942] hover:bg-[#F6F5F2] hover:text-[#181A18]"
    }`;

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#181A18] font-sans antialiased">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4E1DB] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Left: Back + Status */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E1DB] bg-[#F6F5F2] px-3.5 py-1.5 text-xs font-semibold text-[#181A18] transition-colors hover:border-[#890C25] hover:text-[#890C25]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Dashboard</span>
            </Link>

            {statusBadge()}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={submittingAction !== null}
              onClick={() => void handleSave("DRAFT")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D2C9] bg-white px-4 py-2 text-xs font-semibold text-[#181A18] transition-colors hover:border-[#890C25] hover:text-[#890C25] disabled:opacity-50 cursor-pointer"
            >
              {submittingAction === "draft" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileEdit className="h-3.5 w-3.5" />
              )}
              <span>Simpan sebagai Draft</span>
            </button>

            <button
              type="button"
              disabled={submittingAction !== null}
              onClick={() => void handleSave("PUBLISHED")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#890C25] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#6B081B] disabled:opacity-50 cursor-pointer"
            >
              {submittingAction === "publish" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>Publikasikan Berita</span>
            </button>
          </div>
        </div>
      </header>

      {/* Feedback Banners */}
      {(errorMessage || successMessage) && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          {errorMessage && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-rose-500 hover:text-rose-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}
        </div>
      )}

      {/* Main 2-Column Newsroom Layout */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(300px,3fr)] lg:gap-8">
          {/* Left Column (~70%): Writing Canvas */}
          <section
            aria-label="Kanvas Menulis Berita"
            className="rounded-2xl border border-[#E4E1DB] bg-white shadow-2xs"
          >
            {/* Title Input */}
            <div className="px-6 pt-7 pb-4 sm:px-10 sm:pt-9">
              <textarea
                ref={titleRef}
                rows={1}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Tulis judul berita atau publikasi di sini..."
                className="w-full resize-none border-0 bg-transparent font-serif text-3xl font-bold leading-tight text-[#181A18] placeholder:text-[#9C8F85] focus:outline-none focus:ring-0 md:text-4xl"
              />
              <p className="mt-2 text-xs text-[#544942]">
                Penulis: <span className="font-semibold text-[#181A18]">{authorName}</span>
                {" "}&bull;{" "}
                {mode === "edit" ? "Mode Sunting Naskah" : "Naskah Baru"}
              </p>
            </div>

            {/* Sticky Rich Text Toolbar */}
            <div className="sticky top-[57px] z-20 border-y border-[#E4E1DB] bg-white/95 px-4 py-2 backdrop-blur-xs sm:px-8">
              <div className="flex flex-wrap items-center gap-1">
                {/* Group 1: Headings */}
                <button
                  type="button"
                  title="Heading 2"
                  onClick={() =>
                    editor?.chain().focus().toggleHeading({ level: 2 }).run()
                  }
                  className={toolbarBtnClass(
                    editor?.isActive("heading", { level: 2 })
                  )}
                >
                  <Heading2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Heading 3"
                  onClick={() =>
                    editor?.chain().focus().toggleHeading({ level: 3 }).run()
                  }
                  className={toolbarBtnClass(
                    editor?.isActive("heading", { level: 3 })
                  )}
                >
                  <Heading3 className="h-4 w-4" />
                </button>

                <span className="mx-1.5 h-5 w-px bg-[#E4E1DB]" />

                {/* Group 2: Formatting */}
                <button
                  type="button"
                  title="Tebal (Bold)"
                  onClick={() => editor?.chain().focus().toggleBold().run()}
                  className={toolbarBtnClass(editor?.isActive("bold"))}
                >
                  <Bold className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Miring (Italic)"
                  onClick={() => editor?.chain().focus().toggleItalic().run()}
                  className={toolbarBtnClass(editor?.isActive("italic"))}
                >
                  <Italic className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Garis Bawah (Underline)"
                  onClick={() =>
                    editor?.chain().focus().toggleUnderline().run()
                  }
                  className={toolbarBtnClass(editor?.isActive("underline"))}
                >
                  <UnderlineIcon className="h-4 w-4" />
                </button>

                <span className="mx-1.5 h-5 w-px bg-[#E4E1DB]" />

                {/* Group 3: Structure */}
                <button
                  type="button"
                  title="Kutipan Pasal / Doktrin (Blockquote)"
                  onClick={() =>
                    editor?.chain().focus().toggleBlockquote().run()
                  }
                  className={toolbarBtnClass(editor?.isActive("blockquote"))}
                >
                  <Quote className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Daftar Poin (Bullet List)"
                  onClick={() =>
                    editor?.chain().focus().toggleBulletList().run()
                  }
                  className={toolbarBtnClass(editor?.isActive("bulletList"))}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Daftar Bernomor (Ordered List)"
                  onClick={() =>
                    editor?.chain().focus().toggleOrderedList().run()
                  }
                  className={toolbarBtnClass(editor?.isActive("orderedList"))}
                >
                  <ListOrdered className="h-4 w-4" />
                </button>

                <span className="mx-1.5 h-5 w-px bg-[#E4E1DB]" />

                {/* Alignment */}
                <button
                  type="button"
                  title="Rata Kiri"
                  onClick={() =>
                    editor?.chain().focus().setTextAlign("left").run()
                  }
                  className={toolbarBtnClass(
                    editor?.isActive({ textAlign: "left" })
                  )}
                >
                  <AlignLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Rata Tengah"
                  onClick={() =>
                    editor?.chain().focus().setTextAlign("center").run()
                  }
                  className={toolbarBtnClass(
                    editor?.isActive({ textAlign: "center" })
                  )}
                >
                  <AlignCenter className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Rata Kanan"
                  onClick={() =>
                    editor?.chain().focus().setTextAlign("right").run()
                  }
                  className={toolbarBtnClass(
                    editor?.isActive({ textAlign: "right" })
                  )}
                >
                  <AlignRight className="h-4 w-4" />
                </button>

                <span className="mx-1.5 h-5 w-px bg-[#E4E1DB]" />

                {/* Group 4: Media & Links */}
                <button
                  type="button"
                  title="Sisipkan / Ubah Tautan"
                  onClick={openLinkPopover}
                  className={toolbarBtnClass(
                    editor?.isActive("link") || activePopover === "link"
                  )}
                >
                  <Link2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Sisipkan Gambar"
                  onClick={() =>
                    setActivePopover((prev) =>
                      prev === "image" ? null : "image"
                    )
                  }
                  className={toolbarBtnClass(activePopover === "image")}
                >
                  <ImageIcon className="h-4 w-4" />
                </button>

                <span className="mx-1.5 h-5 w-px bg-[#E4E1DB]" />

                {/* Group 5: History */}
                <button
                  type="button"
                  title="Urungkan (Undo)"
                  disabled={!editor?.can().undo()}
                  onClick={() => editor?.chain().focus().undo().run()}
                  className={`${toolbarBtnClass(false)} disabled:opacity-35`}
                >
                  <Undo2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Ulangi (Redo)"
                  disabled={!editor?.can().redo()}
                  onClick={() => editor?.chain().focus().redo().run()}
                  className={`${toolbarBtnClass(false)} disabled:opacity-35`}
                >
                  <Redo2 className="h-4 w-4" />
                </button>
              </div>

              {/* Inline Link Input Bar */}
              {activePopover === "link" && (
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-[#E4E1DB] bg-[#F6F5F2] p-2.5">
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://contoh.ac.id/dokumen-hukum"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyLink();
                      }
                    }}
                    className="min-w-[200px] flex-1 rounded-lg border border-[#D6D2C9] bg-white px-3 py-1.5 text-xs text-[#181A18] focus:border-[#890C25] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={applyLink}
                    className="rounded-lg bg-[#890C25] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6B081B] cursor-pointer"
                  >
                    Terapkan
                  </button>
                  {editor?.isActive("link") && (
                    <button
                      type="button"
                      onClick={() => {
                        editor.chain().focus().unsetLink().run();
                        setActivePopover(null);
                        setLinkUrl("");
                      }}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      Hapus Tautan
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActivePopover(null)}
                    className="p-1 text-[#544942] hover:text-[#181A18] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Inline Image Input Bar */}
              {activePopover === "image" && (
                <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-[#E4E1DB] bg-[#F6F5F2] p-2.5">
                  <input
                    ref={inlineImageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleInlineImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingInlineImage}
                    onClick={() => inlineImageInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6D2C9] bg-white px-3 py-1.5 text-xs font-semibold text-[#181A18] hover:border-[#890C25] hover:text-[#890C25] disabled:opacity-50 cursor-pointer"
                  >
                    {isUploadingInlineImage ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>Unggah Gambar</span>
                  </button>

                  <span className="text-[11px] text-[#544942]">atau URL:</span>

                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... atau /uploads/berita/..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        insertImageByUrl();
                      }
                    }}
                    className="min-w-[180px] flex-1 rounded-lg border border-[#D6D2C9] bg-white px-3 py-1.5 text-xs text-[#181A18] focus:border-[#890C25] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={insertImageByUrl}
                    className="rounded-lg bg-[#890C25] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6B081B] cursor-pointer"
                  >
                    Sisipkan
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePopover(null)}
                    className="p-1 text-[#544942] hover:text-[#181A18] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Editor Typing Area */}
            <div className="px-6 py-6 sm:px-10 sm:py-8">
              <EditorContent editor={editor} />
            </div>
          </section>

          {/* Right Column (~30%): Metadata Settings Sidebar */}
          <aside
            aria-label="Pengaturan Naskah"
            className="space-y-5 lg:sticky lg:top-[80px]"
          >
            {/* Card 1: Status & Category */}
            <div className="rounded-2xl border border-[#E4E1DB] bg-white p-5 shadow-2xs space-y-4">
              <h2 className="border-b border-[#F6F5F2] pb-3 font-serif text-base font-bold text-[#181A18]">
                Pengaturan Penerbitan
              </h2>

              <div>
                <label
                  htmlFor="post-status"
                  className="mb-1.5 block text-xs font-semibold text-[#181A18]"
                >
                  Status Penerbitan
                </label>
                <select
                  id="post-status"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as PostStatusType);
                    setIsDirty(true);
                  }}
                  className="w-full rounded-xl border border-[#D6D2C9] bg-[#F6F5F2] px-3 py-2.5 text-xs font-medium text-[#181A18] focus:border-[#890C25] focus:bg-white focus:outline-none"
                >
                  <option value="PUBLISHED">Langsung Terbit (Aktif)</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Diarsipkan</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="post-category"
                  className="mb-1.5 block text-xs font-semibold text-[#181A18]"
                >
                  Kategori Keilmuan
                </label>
                <select
                  id="post-category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setIsDirty(true);
                  }}
                  className="w-full rounded-xl border border-[#D6D2C9] bg-[#F6F5F2] px-3 py-2.5 text-xs font-medium text-[#181A18] focus:border-[#890C25] focus:bg-white focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Card 2: Cover Image */}
            <div className="rounded-2xl border border-[#E4E1DB] bg-white p-5 shadow-2xs space-y-3">
              <h2 className="border-b border-[#F6F5F2] pb-3 font-serif text-base font-bold text-[#181A18]">
                Gambar Sampul
              </h2>

              <CoverImageUpload
                value={coverImage}
                onChange={(url) => {
                  setCoverImage(url);
                  setIsDirty(true);
                }}
                onError={(msg) => setErrorMessage(msg)}
              />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
