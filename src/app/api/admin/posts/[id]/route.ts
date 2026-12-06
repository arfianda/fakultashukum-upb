import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sanitizeHtml } from "@/lib/sanitize";
import { authorizePermission } from "@/lib/rbac";

const updatePostSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(255).optional(),
  content: z.string().trim().min(10, "Konten minimal 10 karakter").optional(),
  coverImage: z.string().trim().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await authorizePermission("content:write");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { id } = await context.params;
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json(
      { success: false, error: "ID artikel tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updatePostSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.post.findUnique({ where: { id: postId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Artikel tidak ditemukan." },
        { status: 404 }
      );
    }

    const data: {
      title?: string;
      content?: string;
      coverImage?: string | null;
      status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
      publishedAt?: Date | null;
    } = {};

    if (parsed.data.title !== undefined) data.title = parsed.data.title;
    if (parsed.data.content !== undefined) {
      data.content = sanitizeHtml(parsed.data.content);
    }
    if (parsed.data.coverImage !== undefined) {
      data.coverImage = parsed.data.coverImage || "/images/hero-library.jpg";
    }
    if (parsed.data.status !== undefined) {
      data.status = parsed.data.status;
      if (parsed.data.status === "PUBLISHED" && !existing.publishedAt) {
        data.publishedAt = new Date();
      }
    }

    const updated = await prisma.post.update({
      where: { id: postId },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "UPDATE_POST",
        entity: "Post",
        entityId: String(updated.id),
        meta: { title: updated.title, status: updated.status },
      },
    });

    revalidatePath("/");
    revalidatePath("/berita");
    revalidatePath(`/berita/${updated.slug}`);

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await authorizePermission("content:write");
  if (!authResult.authorized) {
    return authResult.response;
  }

  const { id } = await context.params;
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return NextResponse.json(
      { success: false, error: "ID artikel tidak valid." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.post.findUnique({ where: { id: postId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Artikel tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.post.delete({ where: { id: postId } });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "DELETE_POST",
        entity: "Post",
        entityId: String(postId),
        meta: { title: existing.title },
      },
    });

    revalidatePath("/");
    revalidatePath("/berita");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
