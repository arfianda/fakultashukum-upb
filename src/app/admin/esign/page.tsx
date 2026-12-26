import React from "react";
import { requireAuthenticatedUser, ROLE_LABELS } from "@/lib/rbac";
import {
  getEsignBadgeCountForRole,
  getEsignRequestsForUser,
} from "@/lib/esign-queries";
import { getAdminDashboardSummary } from "@/lib/admin-dashboard";
import { EsignDashboardClient } from "@/components/admin/EsignDashboardClient";

export const dynamic = "force-dynamic";

interface AdminEsignPageProps {
  searchParams: Promise<{
    tab?: string;
    id?: string;
  }>;
}

export default async function AdminEsignPage({
  searchParams,
}: AdminEsignPageProps) {
  const user = await requireAuthenticatedUser();
  const resolvedParams = await searchParams;

  const [initialRequests, esignBadgeCount, dashboardSummary] = await Promise.all(
    [
      getEsignRequestsForUser({ id: user.id, role: user.role }),
      getEsignBadgeCountForRole(user.role),
      getAdminDashboardSummary({ role: user.role, userId: user.id }),
    ]
  );

  return (
    <EsignDashboardClient
      currentUser={{
        id: user.id,
        name: user.name,
        email: user.email,
        identifier: user.identifier,
        role: user.role,
        roleLabel: ROLE_LABELS[user.role] || user.role,
      }}
      initialRequests={initialRequests}
      initialBadgeCount={esignBadgeCount}
      actionQueue={dashboardSummary.actionQueue}
      initialTab={resolvedParams.tab}
      initialSelectedId={resolvedParams.id}
    />
  );
}
