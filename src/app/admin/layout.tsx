import React from "react";
import { requireAuthenticatedUser } from "@/lib/rbac";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuthenticatedUser();

  return <>{children}</>;
}

