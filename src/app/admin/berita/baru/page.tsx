import React from "react";
import { requireAuthenticatedUser } from "@/lib/rbac";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const user = await requireAuthenticatedUser();

  return <ArticleEditor mode="create" authorName={user.name} />;
}
