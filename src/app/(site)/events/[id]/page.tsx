import Link from "next/link";
import { notFound } from "next/navigation";
import { EventStatus, RegistrationStatus } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";
import { JoinEventForm } from "@/components/forms/join-event-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { ensureLocalUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      organization: true,
      _count: {
        select: {
          registrations: {
            where: { status: RegistrationStatus.CONFIRMED },
          },
        },
      },
    },
  });

  if (!event) notFound();

  if (event.status !== EventStatus.PUBLISHED) {
    const session = await auth();
    if (!session.userId) notFound();
  }

  const localUser = await ensureLocalUser();
  let alreadyJoined = false;
  if (localUser) {
    const registration = await prisma.registration.findUnique({
      where: {
        eventId_userId: { eventId: event.id, userId: localUser.id },
      },
    });
    alreadyJoined = registration?.status === RegistrationStatus.CONFIRMED;
  }

  const filled = event._count.registrations;
  const isFull = filled >= event.capacity;
  const isPublished = event.status === EventStatus.PUBLISHED;

  let disabledReason: string | undefined;
  if (!isPublished) {
    disabledReason = "This event is not open for registration.";
  } else if (alreadyJoined) {
    disabledReason = "You are already registered.";
  } else if (isFull) {
    disabledReason = "This event is full.";
  } else if (!localUser) {
    disabledReason = "Sign in to join this event.";
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <span className="font-semibold text-primary">1. Category</span>
        <Icon name="chevron_right" className="text-base" />
        <span>2. Details</span>
        <Icon name="chevron_right" className="text-base" />
        <span>3. Confirm</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div>
            <div className="mb-3 flex flex-wrap gap-2">
              <Badge
                variant={
                  event.status === "PUBLISHED"
                    ? "success"
                    : event.status === "CANCELLED"
                      ? "danger"
                      : "warning"
                }
              >
                {event.status === "PUBLISHED"
                  ? "Registration Open"
                  : event.status}
              </Badge>
              <Badge variant="secondary">{event.distance}</Badge>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-on-surface">
              {event.title}
            </h1>
            <p className="mt-2 text-muted">
              Hosted by {event.organization.name}
            </p>
          </div>

          <div className="card-elevated p-6">
            <h2 className="text-xl font-bold text-on-surface">
              Select Your Category
            </h2>
            <p className="mt-1 text-sm text-muted">
              Choose the race distance that matches your goals.
            </p>
            <div className="mt-5 rounded-xl border-2 border-primary bg-surface-lowest p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-bold uppercase text-on-primary">
                  {event.distance}
                </span>
                <Icon name="check_circle" className="text-primary" filled />
              </div>
              <h3 className="text-lg font-bold text-on-surface">
                {event.distance} entry
              </h3>
              <p className="mt-2 text-sm text-muted">
                {event.description ||
                  "Official distance category for this race."}
              </p>
              <p className="mt-4 text-sm font-medium text-secondary">
                {filled} / {event.capacity} spots filled
              </p>
            </div>
          </div>

          <div className="card-elevated p-6">
            <h2 className="text-xl font-bold text-on-surface">Event details</h2>
            <div className="mt-4 grid gap-3 text-sm text-muted sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <Icon name="calendar_month" />
                {event.startsAt.toLocaleString()}
              </p>
              <p className="flex items-center gap-2">
                <Icon name="location_on" />
                {event.location}
              </p>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-on-surface">
              {event.description || "No description provided."}
            </p>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card-elevated p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Selected event
            </p>
            <h2 className="mt-2 text-2xl font-bold text-on-surface">
              {event.title}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              <Icon name="calendar_month" className="text-base" />
              {event.startsAt.toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
            <div className="my-5 border-t border-outline-variant/40" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Distance</span>
                <span className="font-semibold text-on-surface">
                  {event.distance}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Capacity</span>
                <span className="font-semibold text-on-surface">
                  {filled}/{event.capacity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Organizer</span>
                <span className="font-semibold text-on-surface">
                  {event.organization.name}
                </span>
              </div>
            </div>
            <div className="my-5 border-t border-outline-variant/40" />
            <JoinEventForm
              eventId={event.id}
              disabled={
                !isPublished || alreadyJoined || isFull || !localUser
              }
              disabledReason={disabledReason}
            />
            <p className="mt-4 rounded-lg bg-secondary-container/40 p-3 text-xs text-on-secondary-container">
              Secure your spot today. Capacity is limited and closes when full.
            </p>
          </div>
          <Button asChild variant="outline" className="w-full">
            <Link href="/events">
              <Icon name="arrow_back" />
              Back to events
            </Link>
          </Button>
        </aside>
      </div>
    </div>
  );
}
