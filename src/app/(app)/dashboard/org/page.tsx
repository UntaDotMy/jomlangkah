import Link from "next/link";
import { RegistrationStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { StatCard } from "@/components/stat-card";
import { ensureLocalUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function OrgListPage() {
  const user = await ensureLocalUser();
  if (!user) return null;

  const memberships = await prisma.organizationMember.findMany({
    where: { userId: user.id },
    include: {
      organization: {
        include: {
          events: {
            include: {
              _count: {
                select: {
                  registrations: {
                    where: { status: RegistrationStatus.CONFIRMED },
                  },
                },
              },
            },
            orderBy: { startsAt: "desc" },
          },
          _count: { select: { events: true, members: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const allEvents = memberships.flatMap((m) =>
    m.organization.events.map((event) => ({
      ...event,
      organizationName: m.organization.name,
      organizationId: m.organizationId,
    })),
  );
  const totalRegistrations = allEvents.reduce(
    (sum, event) => sum + event._count.registrations,
    0,
  );
  const activeEvents = allEvents.filter((e) => e.status === "PUBLISHED").length;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-on-surface">
            Performance
            <br />
            Overview
          </h1>
          <p className="mt-2 text-muted">
            Track your metrics and manage upcoming events.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/organizations/new">
            <Icon name="add" />
            Register organization
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total Registrations"
          value={totalRegistrations.toLocaleString()}
          icon="group"
          hint="Across your organizations"
        />
        <StatCard
          label="Organizations"
          value={memberships.length}
          icon="storefront"
        />
        <StatCard
          label="Active Events"
          value={activeEvents}
          icon="flag"
          hint={`${allEvents.length} total events`}
        />
      </div>

      <section className="card-elevated overflow-hidden">
        <div className="flex items-center justify-between border-b border-outline-variant/30 px-6 py-4">
          <h2 className="text-xl font-bold text-on-surface">Active Races</h2>
          <span className="text-sm font-semibold text-secondary">
            {allEvents.length} total
          </span>
        </div>
        {allEvents.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No events yet. Open an organization and create your first race.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface-low text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-6 py-3 font-semibold">Event name</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Registrations</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allEvents.map((event) => (
                  <tr
                    key={event.id}
                    className="border-t border-outline-variant/25"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-on-surface">
                        {event.title}
                      </p>
                      <p className="text-xs text-muted">
                        {event.organizationName} · {event.location}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-muted">
                      {event.startsAt.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={
                          event.status === "PUBLISHED"
                            ? "rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800"
                            : event.status === "CANCELLED"
                              ? "rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800"
                              : "rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800"
                        }
                      >
                        {event.status === "PUBLISHED"
                          ? "Registration Open"
                          : event.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-medium text-on-surface">
                      {event._count.registrations} / {event.capacity}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <Link
                          href={`/dashboard/org/${event.organizationId}/events/${event.id}`}
                          className="rounded-md p-1.5 text-secondary hover:bg-surface-container"
                          aria-label="Edit event"
                        >
                          <Icon name="edit" />
                        </Link>
                        <Link
                          href={`/dashboard/org/${event.organizationId}/events/${event.id}`}
                          className="rounded-md p-1.5 text-secondary hover:bg-surface-container"
                          aria-label="Participants"
                        >
                          <Icon name="group" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {memberships.map((membership) => (
          <div key={membership.id} className="card-elevated p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-on-surface">
                  {membership.organization.name}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {membership.organization._count.events} events ·{" "}
                  {membership.organization._count.members} members
                </p>
              </div>
              <Button asChild size="sm">
                <Link href={`/dashboard/org/${membership.organizationId}`}>
                  Open
                </Link>
              </Button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
