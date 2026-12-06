import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizePermission } from "@/lib/rbac";

const updateEventSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(255).optional(),
  description: z.string().trim().min(5, "Deskripsi wajib diisi").optional(),
  eventDate: z.string().optional(),
  location: z.string().trim().min(2, "Lokasi wajib diisi").optional(),
  speaker: z.string().trim().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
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
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json(
      { success: false, error: "ID agenda tidak valid." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const parsed = updateEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data agenda tidak valid.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.event.findUnique({ where: { id: eventId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Agenda tidak ditemukan." },
        { status: 404 }
      );
    }

    const data: {
      title?: string;
      description?: string;
      eventDate?: Date;
      location?: string;
      speaker?: string | null;
      status?: "DRAFT" | "PUBLISHED";
    } = {};

    if (parsed.data.title !== undefined) data.title = parsed.data.title;
    if (parsed.data.description !== undefined) {
      data.description = parsed.data.description;
    }
    if (parsed.data.eventDate !== undefined && parsed.data.eventDate) {
      data.eventDate = new Date(parsed.data.eventDate);
    }
    if (parsed.data.location !== undefined) data.location = parsed.data.location;
    if (parsed.data.speaker !== undefined) {
      data.speaker = parsed.data.speaker || null;
    }
    if (parsed.data.status !== undefined) data.status = parsed.data.status;

    const updated = await prisma.event.update({
      where: { id: eventId },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "UPDATE_EVENT",
        entity: "Event",
        entityId: String(updated.id),
        meta: { title: updated.title, status: updated.status },
      },
    });

    revalidatePath("/");
    revalidatePath("/agenda");
    revalidatePath(`/agenda/${updated.slug}`);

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
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json(
      { success: false, error: "ID agenda tidak valid." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.event.findUnique({ where: { id: eventId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Agenda tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.event.delete({ where: { id: eventId } });

    await prisma.auditLog.create({
      data: {
        actorId: authResult.user.id,
        action: "DELETE_EVENT",
        entity: "Event",
        entityId: String(eventId),
        meta: { title: existing.title },
      },
    });

    revalidatePath("/");
    revalidatePath("/agenda");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
