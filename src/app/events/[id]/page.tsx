import Link from "next/link";
import { notFound } from "next/navigation";
import { EventStatus, RegistrationStatus } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";
import { JoinEventForm } from "@/components/forms/join-event-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

  if (!event) {
    notFound();
  }

  if (event.status !== EventStatus.PUBLISHED) {
    const session = await auth();
    if (!session.userId) {
      notFound();
    }
  }

  const localUser = await ensureLocalUser();
  let alreadyJoined = false;
  if (localUser) {
    const registration = await prisma.registration.findUnique({
      where: {
        eventId_userId: { eventId: event.id, userId: localUser.id },
      },
    });
    alreadyJoined =
      registration?.status === RegistrationStatus.CONFIRMED;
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
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            <Badge
              variant={
                event.status === "PUBLISHED"
                  ? "success"
                  : event.status === "CANCELLED"
                    ? "danger"
                    : "warning"
              }
            >
              {event.status}
            </Badge>
            <Badge variant="secondary">{event.distance}</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-on-surface">
            {event.title}
          </h1>
          <p className="mt-2 text-muted">
            Hosted by {event.organization.name}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/events">Back to events</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>About this event</CardTitle>
            <CardDescription>
              {event.startsAt.toLocaleString()} · {event.location}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-on-surface">
            <p className="whitespace-pre-wrap text-muted">
              {event.description || "No description provided."}
            </p>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <p>
                <span className="font-medium text-on-surface">Distance:</span>{" "}
                {event.distance}
              </p>
              <p>
                <span className="font-medium text-on-surface">Capacity:</span>{" "}
                {filled}/{event.capacity}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Registration</CardTitle>
            <CardDescription>
              {filled} of {event.capacity} spots filled
            </CardDescription>
          </CardHeader>
          <CardContent>
            <JoinEventForm
              eventId={event.id}
              disabled={
                !isPublished || alreadyJoined || isFull || !localUser
              }
              disabledReason={disabledReason}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
