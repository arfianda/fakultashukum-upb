import React from "react";
import { requireAuthenticatedUser, ROLE_LABELS } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { initialPosts, initialEvents, PostItem, EventItem } from "@/data/initialData";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  // Sementara: seluruh pengguna terautentikasi dapat mengakses dashboard Lintas Hukum
  const user = await requireAuthenticatedUser();

  const [userCount, dbPostsRaw, dbEventsRaw] = await Promise.all([
    prisma.user.count(),
    prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    }),
    prisma.event.findMany({
      orderBy: { eventDate: "asc" },
    }),
  ]);

  const dbPosts: PostItem[] =
    dbPostsRaw.length > 0
      ? dbPostsRaw.map((p) => {
          const plain = p.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
          const excerpt = plain.length > 160 ? plain.slice(0, 160) + "..." : plain;
          return {
            id: p.id,
            title: p.title,
            slug: p.slug,
            excerpt,
            content: p.content,
            category: "Berita Fakultas",
            author: p.author?.name || "Admin FH UPB",
            authorRole: ROLE_LABELS[p.author?.role || "ADMIN"] || "Administrator",
            publishedAt: (p.publishedAt || p.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
            readTime: `${Math.max(1, Math.ceil(plain.split(" ").length / 180))} menit baca`,
            coverImage: p.coverImage || "/images/hero-library.jpg",
            status: p.status as PostItem["status"],
          };
        })
      : initialPosts;

  const dbEvents: EventItem[] =
    dbEventsRaw.length > 0
      ? dbEventsRaw.map((e) => ({
          id: e.id,
          title: e.title,
          slug: e.slug,
          description: e.description,
          eventDate: new Date(e.eventDate).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
          isoDate: new Date(e.eventDate).toISOString().slice(0, 10),
          time: "09.00 - 12.30 WIB",
          location: e.location,
          speaker: e.speaker || "Narasumber Pakar Hukum",
          speakerRole: "Akademisi / Praktisi Hukum",
          badge: "Agenda Fakultas",
          status: e.status as EventItem["status"],
        }))
      : initialEvents;

  return (
    <AdminDashboardClient
      currentUser={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        roleLabel: ROLE_LABELS[user.role] || user.role,
      }}
      stats={{
        userCount,
        dbPostCount: dbPostsRaw.length,
        dbEventCount: dbEventsRaw.length,
      }}
      initialDbPosts={dbPosts}
      initialDbEvents={dbEvents}
    />
  );
}
