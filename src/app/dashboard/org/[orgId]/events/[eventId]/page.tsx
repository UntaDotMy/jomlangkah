import Link from "next/link";
import { notFound } from "next/navigation";
import { RegistrationStatus } from "@prisma/client";
import { EventForm } from "@/components/forms/event-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireOrgMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function toLocalInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function ManageEventPage({
  params,
}: {
  params: Promise<{ orgId: string; eventId: string }>;
}) {
  const { orgId, eventId } = await params;

  try {
    await requireOrgMember(orgId);
  } catch {
    notFound();
  }

  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId: orgId },
    include: {
      registrations: {
        where: { status: RegistrationStatus.CONFIRMED },
        include: { user: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex gap-2">
            <Badge>{event.status}</Badge>
            <Badge variant="secondary">{event.distance}</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-on-surface">
            {event.title}
          </h1>
          <p className="mt-2 text-muted">
            {event.registrations.length}/{event.capacity} participants
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/events/${event.id}`}>Public page</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href={`/dashboard/org/${orgId}`}>Back to org</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Edit event</CardTitle>
            <CardDescription>
              Update details or change publish status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EventForm
              organizationId={orgId}
              mode="edit"
              event={{
                id: event.id,
                title: event.title,
                description: event.description,
                location: event.location,
                distance: event.distance,
                startsAt: toLocalInputValue(event.startsAt),
                capacity: event.capacity,
                status: event.status,
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Participants</CardTitle>
            <CardDescription>
              Confirmed registrations for this event.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {event.registrations.length === 0 ? (
              <p className="text-sm text-zinc-500">No participants yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b text-zinc-500">
                    <tr>
                      <th className="py-2 pr-3 font-medium">Name</th>
                      <th className="py-2 pr-3 font-medium">Email</th>
                      <th className="py-2 font-medium">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.registrations.map((registration) => (
                      <tr key={registration.id} className="border-b border-zinc-100">
                        <td className="py-2 pr-3">
                          {registration.user.name || "—"}
                        </td>
                        <td className="py-2 pr-3">{registration.user.email}</td>
                        <td className="py-2">
                          {registration.createdAt.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
