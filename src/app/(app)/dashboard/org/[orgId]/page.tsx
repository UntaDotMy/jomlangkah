import Link from "next/link";
import { notFound } from "next/navigation";
import { RegistrationStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { StatCard } from "@/components/stat-card";
import { requireOrgMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function OrgDashboardPage({
  params,
}: {
  params: Promise<{ orgId: string }>;
}) {
  const { orgId } = await params;

  try {
    await requireOrgMember(orgId);
  } catch {
    notFound();
  }

  const organization = await prisma.organization.findUnique({
    where: { id: orgId },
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
    },
  });

  if (!organization) notFound();

  const totalRegs = organization.events.reduce(
    (sum, e) => sum + e._count.registrations,
    0,
  );
  const published = organization.events.filter(
    (e) => e.status === "PUBLISHED",
  ).length;
  const totalCapacity = organization.events.reduce(
    (s, e) => s + e.capacity,
    0,
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">
            Organizer console
          </p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-on-surface">
            {organization.name}
          </h1>
          <p className="mt-2 max-w-2xl text-muted">
            {organization.description ||
              "Track metrics and manage upcoming events."}
          </p>
        </div>
        <Button asChild size="lg">
          <Link href={`/dashboard/org/${orgId}/events/new`}>
            <Icon name="add" />
            Create New Race
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total Registrations"
          value={totalRegs.toLocaleString()}
          icon="group"
        />
        <StatCard
          label="Active Events"
          value={published}
          icon="flag"
          hint={`${organization.events.length} total`}
        />
        <StatCard
          label="Capacity fill"
          value={
            organization.events.length
              ? `${Math.round((totalRegs / Math.max(1, totalCapacity)) * 100)}%`
              : "0%"
          }
          icon="pie_chart"
        />
      </div>

      <section className="card-elevated overflow-hidden">
        <div className="flex items-center justify-between border-b border-outline-variant/30 px-6 py-4">
          <h2 className="text-xl font-bold text-on-surface">Active Races</h2>
          <Link
            href={`/dashboard/org/${orgId}/events/new`}
            className="text-sm font-semibold text-secondary"
          >
            Create race →
          </Link>
        </div>
        {organization.events.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No events yet. Create your first running event.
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
                {organization.events.map((event) => (
                  <tr
                    key={event.id}
                    className="border-t border-outline-variant/25"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-on-surface">
                        {event.title}
                      </p>
                      <p className="text-xs text-muted">
                        {event.location} · {event.distance}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-muted">
                      {event.startsAt.toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant={
                          event.status === "PUBLISHED"
                            ? "success"
                            : event.status === "CANCELLED"
                              ? "danger"
                              : "secondary"
                        }
                      >
                        {event.status === "PUBLISHED"
                          ? "Registration Open"
                          : event.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 font-medium">
                      {event._count.registrations} / {event.capacity}
                    </td>
                    <td className="px-4 py-4">
                      <Button asChild size="sm" variant="outline">
                        <Link
                          href={`/dashboard/org/${orgId}/events/${event.id}`}
                        >
                          Manage
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
