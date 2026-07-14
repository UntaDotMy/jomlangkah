"use server";

import {
  EventStatus,
  OrgMemberRole,
  RegistrationStatus,
} from "@prisma/client";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ensureLocalUser,
  requireLocalUser,
  requireOrgMember,
  requirePlatformAdmin,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export type ActionState = {
  ok: boolean;
  message?: string;
};

const orgSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(2000).optional(),
});

const eventSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(5000).optional(),
  location: z.string().min(2).max(200),
  distance: z.string().min(1).max(80),
  startsAt: z.string().min(1),
  capacity: z.coerce.number().int().min(1).max(100000),
  status: z.nativeEnum(EventStatus).default(EventStatus.DRAFT),
  organizationId: z.string().min(1),
});

function formDataToObject(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

export async function createOrganization(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await auth.protect();
    const user = await requireLocalUser();
    const parsed = orgSchema.safeParse(formDataToObject(formData));
    if (!parsed.success) {
      return { ok: false, message: "Please check organization fields." };
    }

    const baseSlug = slugify(parsed.data.name) || "organization";
    let slug = baseSlug;
    let suffix = 1;
    while (await prisma.organization.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const organization = await prisma.organization.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        slug,
        members: {
          create: {
            userId: user.id,
            role: OrgMemberRole.ORG_ADMIN,
          },
        },
      },
    });

    revalidatePath("/dashboard/org");
    redirect(`/dashboard/org/${organization.id}`);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { ok: false, message: "Please sign in first." };
    }
    if (error && typeof error === "object" && "digest" in error) {
      throw error;
    }
    return { ok: false, message: "Could not create organization." };
  }
}

export async function createEvent(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await auth.protect();
    const parsed = eventSchema.safeParse(formDataToObject(formData));
    if (!parsed.success) {
      return { ok: false, message: "Please check event fields." };
    }

    const { user } = await requireOrgMember(parsed.data.organizationId);
    const startsAt = new Date(parsed.data.startsAt);
    if (Number.isNaN(startsAt.getTime())) {
      return { ok: false, message: "Invalid start date/time." };
    }

    const baseSlug = slugify(parsed.data.title) || "event";
    let slug = baseSlug;
    let suffix = 1;
    while (
      await prisma.event.findUnique({
        where: {
          organizationId_slug: {
            organizationId: parsed.data.organizationId,
            slug,
          },
        },
      })
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const event = await prisma.event.create({
      data: {
        organizationId: parsed.data.organizationId,
        createdById: user.id,
        title: parsed.data.title,
        slug,
        description: parsed.data.description || null,
        location: parsed.data.location,
        distance: parsed.data.distance,
        startsAt,
        capacity: parsed.data.capacity,
        status: parsed.data.status,
      },
    });

    revalidatePath("/events");
    revalidatePath(`/dashboard/org/${parsed.data.organizationId}`);
    redirect(`/dashboard/org/${parsed.data.organizationId}/events/${event.id}`);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { ok: false, message: "Please sign in first." };
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return { ok: false, message: "You are not a member of this organization." };
    }
    if (error && typeof error === "object" && "digest" in error) {
      throw error;
    }
    return { ok: false, message: "Could not create event." };
  }
}

export async function updateEvent(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await auth.protect();
    const eventId = String(formData.get("eventId") || "");
    if (!eventId) {
      return { ok: false, message: "Missing event id." };
    }

    const existing = await prisma.event.findUnique({ where: { id: eventId } });
    if (!existing) {
      return { ok: false, message: "Event not found." };
    }

    await requireOrgMember(existing.organizationId);

    const parsed = eventSchema
      .omit({ organizationId: true })
      .safeParse(formDataToObject(formData));
    if (!parsed.success) {
      return { ok: false, message: "Please check event fields." };
    }

    const startsAt = new Date(parsed.data.startsAt);
    if (Number.isNaN(startsAt.getTime())) {
      return { ok: false, message: "Invalid start date/time." };
    }

    await prisma.event.update({
      where: { id: eventId },
      data: {
        title: parsed.data.title,
        description: parsed.data.description || null,
        location: parsed.data.location,
        distance: parsed.data.distance,
        startsAt,
        capacity: parsed.data.capacity,
        status: parsed.data.status,
      },
    });

    revalidatePath("/events");
    revalidatePath(`/events/${eventId}`);
    revalidatePath(`/dashboard/org/${existing.organizationId}`);
    revalidatePath(`/dashboard/org/${existing.organizationId}/events/${eventId}`);
    return { ok: true, message: "Event updated." };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { ok: false, message: "Please sign in first." };
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return { ok: false, message: "You cannot edit this event." };
    }
    return { ok: false, message: "Could not update event." };
  }
}

export async function joinEvent(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await auth.protect();
    const user = await requireLocalUser();
    const eventId = String(formData.get("eventId") || "");
    if (!eventId) {
      return { ok: false, message: "Missing event id." };
    }

    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        _count: {
          select: {
            registrations: {
              where: { status: RegistrationStatus.CONFIRMED },
            },
          },
        },
      },
    });

    if (!event || event.status !== EventStatus.PUBLISHED) {
      return { ok: false, message: "This event is not open for registration." };
    }

    const existing = await prisma.registration.findUnique({
      where: {
        eventId_userId: { eventId, userId: user.id },
      },
    });
    if (existing && existing.status === RegistrationStatus.CONFIRMED) {
      return { ok: false, message: "You are already registered for this event." };
    }

    if (event._count.registrations >= event.capacity) {
      return { ok: false, message: "This event is full." };
    }

    if (existing) {
      await prisma.registration.update({
        where: { id: existing.id },
        data: { status: RegistrationStatus.CONFIRMED },
      });
    } else {
      await prisma.registration.create({
        data: {
          eventId,
          userId: user.id,
          status: RegistrationStatus.CONFIRMED,
        },
      });
    }

    revalidatePath(`/events/${eventId}`);
    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/org/${event.organizationId}/events/${eventId}`);
    return { ok: true, message: "You have joined the event." };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return { ok: false, message: "Please sign in to join this event." };
    }
    return { ok: false, message: "Could not join event." };
  }
}

export async function ensureProfile(): Promise<void> {
  await ensureLocalUser();
}

export async function getAdminSnapshot() {
  await requirePlatformAdmin();
  const [users, organizations, events, registrations] = await Promise.all([
    prisma.user.count(),
    prisma.organization.count(),
    prisma.event.count(),
    prisma.registration.count({
      where: { status: RegistrationStatus.CONFIRMED },
    }),
  ]);
  return { users, organizations, events, registrations };
}
