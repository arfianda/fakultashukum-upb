import React from "react";
import { notFound } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export const dynamic = "force-dynamic";

interface EditArticlePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const user = await requireAuthenticatedUser();
  const { id } = await params;
  const postId = Number(id);

  if (!Number.isInteger(postId) || postId <= 0) {
    notFound();
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!post) {
    notFound();
  }

  return (
    <ArticleEditor
      mode="edit"
      authorName={post.author?.name || user.name}
      initialPost={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        content: post.content,
        coverImage: post.coverImage,
        status: post.status,
      }}
    />
  );
}
