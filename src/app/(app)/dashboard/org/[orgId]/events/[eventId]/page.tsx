import Link from "next/link";
import { notFound } from "next/navigation";
import { RegistrationStatus } from "@prisma/client";
import { EventForm } from "@/components/forms/event-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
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

  if (!event) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex gap-2">
            <Badge>{event.status}</Badge>
            <Badge variant="secondary">{event.distance}</Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-on-surface">
            {event.title}
          </h1>
          <p className="mt-2 text-muted">
            {event.registrations.length}/{event.capacity} participants
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/events/${event.id}`}>
              <Icon name="public" />
              Public page
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href={`/dashboard/org/${orgId}`}>Back to org</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card-elevated p-6">
          <h2 className="text-xl font-bold text-on-surface">Edit event</h2>
          <p className="mt-1 text-sm text-muted">
            Update details or change publish status.
          </p>
          <div className="mt-6">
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
          </div>
        </section>

        <section className="card-elevated overflow-hidden">
          <div className="border-b border-outline-variant/30 px-6 py-4">
            <h2 className="text-xl font-bold text-on-surface">Participants</h2>
            <p className="mt-1 text-sm text-muted">
              Confirmed registrations for this event.
            </p>
          </div>
          <div className="p-0">
            {event.registrations.length === 0 ? (
              <p className="p-6 text-sm text-muted">No participants yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-low text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Name</th>
                      <th className="px-4 py-3 font-semibold">Email</th>
                      <th className="px-4 py-3 font-semibold">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.registrations.map((registration) => (
                      <tr
                        key={registration.id}
                        className="border-t border-outline-variant/25"
                      >
                        <td className="px-6 py-3 font-medium text-on-surface">
                          {registration.user.name || "—"}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {registration.user.email}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {registration.createdAt.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
