import { prisma } from "@/lib/prisma";
import {
  initialFaculty,
  PostItem,
  EventItem,
  FacultyItem,
} from "@/data/initialData";

export async function getPublishedPosts(): Promise<PostItem[]> {
  try {
    const posts = await prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return posts.map((p) => {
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
        authorRole: "Administrator Fakultas",
        publishedAt: (p.publishedAt || p.createdAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        readTime: `${Math.max(1, Math.ceil(plain.split(" ").length / 180))} menit baca`,
        coverImage: p.coverImage || "/images/hero-library.jpg",
        status: p.status as "PUBLISHED",
      };
    });
  } catch {
    return [];
  }
}

export async function getUpcomingEvents(): Promise<EventItem[]> {
  try {
    const events = await prisma.event.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { eventDate: "asc" },
    });

    return events.map((e) => ({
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
      status: e.status as "PUBLISHED",
    }));
  } catch {
    return [];
  }
}

export async function getActiveFaculty(): Promise<FacultyItem[]> {
  try {
    const faculty = await prisma.faculty.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });

    if (faculty && faculty.length > 0) {
      return faculty.map((f) => {
        let category: "struktural" | "dosen" | "staf" = "dosen";
        if (f.category === "STRUKTURAL") {
          category = "struktural";
        } else if (f.category === "STAF") {
          category = "staf";
        } else if (f.category === "DOSEN") {
          const lowerTitle = f.titles.toLowerCase();
          if (
            lowerTitle.includes("staf") ||
            lowerTitle.includes("staff") ||
            lowerTitle.includes("sekretariat") ||
            lowerTitle.includes("administrasi") ||
            lowerTitle.includes("tenaga kependidikan")
          ) {
            category = "staf";
          } else {
            category = "dosen";
          }
        }

        return {
          id: f.id,
          name: f.name,
          titles: f.titles,
          nip: f.nip || "",
          nidn: f.nidn,
          functionalRank: f.functionalRank,
          employmentType: f.employmentType,
          academicNote: f.academicNote,
          specialization: f.specialization,
          bioQuote: f.bioQuote,
          profileImage: f.profileImage || "",
          researchLink: f.researchLink || undefined,
          displayOrder: f.displayOrder,
          isActive: f.isActive,
          category,
        };
      });
    }
  } catch {
    // Database connection fallback
  }

  return initialFaculty;
}

export const getFacultyData = getActiveFaculty;


export async function getPostBySlug(slug: string): Promise<PostItem | null> {
  try {
    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (post && post.status === "PUBLISHED") {
      const plain = post.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const excerpt = plain.length > 160 ? plain.slice(0, 160) + "..." : plain;
      return {
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt,
        content: post.content,
        category: "Berita Fakultas",
        author: post.author?.name || "Admin FH UPB",
        authorRole: "Administrator Fakultas",
        publishedAt: (post.publishedAt || post.createdAt).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        readTime: `${Math.max(1, Math.ceil(plain.split(" ").length / 180))} menit baca`,
        coverImage: post.coverImage || "/images/hero-library.jpg",
        status: post.status as "PUBLISHED",
      };
    }
  } catch {
    // Database error
  }

  return null;
}

export async function getEventBySlug(slug: string): Promise<EventItem | null> {
  try {
    const event = await prisma.event.findUnique({
      where: { slug },
    });

    if (event && event.status === "PUBLISHED") {
      return {
        id: event.id,
        title: event.title,
        slug: event.slug,
        description: event.description,
        eventDate: new Date(event.eventDate).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        isoDate: new Date(event.eventDate).toISOString().slice(0, 10),
        time: "09.00 - 12.30 WIB",
        location: event.location,
        speaker: event.speaker || "Narasumber Pakar Hukum",
        speakerRole: "Akademisi / Praktisi Hukum",
        badge: "Agenda Fakultas",
        status: event.status as "PUBLISHED",
      };
    }
  } catch {
    // Database error
  }

  return null;
}

export function createFacultySlug(name: string, fallbackTitle?: string): string {
  const source = name && name.trim().length > 0 ? name.trim() : fallbackTitle || "jajaran-fakultas-hukum";
  return source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function getFacultyBySlug(slug: string): Promise<(FacultyItem & { slug: string }) | null> {
  const allFaculty = await getFacultyData();
  const normalizedQuery = slug.toLowerCase().replace(/[^a-z0-9]/g, "");

  const exactMatch = allFaculty.find((f) => {
    const label = f.name && f.name.trim().length > 0 ? f.name : f.titles;
    const fullSlug = createFacultySlug(f.name, f.titles);
    const normalizedName = label.toLowerCase().replace(/[^a-z0-9]/g, "");
    return fullSlug === slug || normalizedName === normalizedQuery;
  });

  const found =
    exactMatch ||
    allFaculty.find((f) => {
      const label = f.name && f.name.trim().length > 0 ? f.name : f.titles;
      const normalizedName = label.toLowerCase().replace(/[^a-z0-9]/g, "");
      return (
        normalizedName.includes(normalizedQuery) ||
        normalizedQuery.includes(normalizedName)
      );
    });

  if (!found) return null;

  return {
    ...found,
    slug: createFacultySlug(found.name, found.titles),
  };
}

