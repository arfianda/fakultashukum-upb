import { NextResponse } from "next/server";
import { authorizePermission } from "@/lib/rbac";
import { getAdminDashboardSummary } from "@/lib/admin-dashboard";

export const dynamic = "force-dynamic";

export async function GET() {
  const authResult = await authorizePermission("content:read");
  if (!authResult.authorized) {
    return authResult.response;
  }

  try {
    const summary = await getAdminDashboardSummary({
      role: authResult.user.role,
      userId: authResult.user.id,
    });
    return NextResponse.json({ success: true, data: summary });
  } catch (error) {
    console.error("Failed to load admin dashboard summary:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memuat ringkasan dashboard." },
      { status: 500 }
    );
  }
}
