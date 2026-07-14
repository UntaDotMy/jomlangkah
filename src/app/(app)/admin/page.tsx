import Link from "next/link";
import { PlatformRole, RegistrationStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { StatCard } from "@/components/stat-card";
import { ensureLocalUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await ensureLocalUser();

  if (!user || user.role !== PlatformRole.PLATFORM_ADMIN) {
    return (
      <div className="card-elevated mx-auto max-w-xl p-8">
        <h1 className="text-2xl font-bold text-on-surface">
          Admin access required
        </h1>
        <p className="mt-2 text-sm text-muted">
          Set your user role to PLATFORM_ADMIN in Prisma Studio after first
          sign-in.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  const [users, organizations, events, registrations, recentOrgs, recentEvents] =
    await Promise.all([
      prisma.user.count(),
      prisma.organization.count(),
      prisma.event.count(),
      prisma.registration.count({
        where: { status: RegistrationStatus.CONFIRMED },
      }),
      prisma.organization.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { _count: { select: { events: true, members: true } } },
      }),
      prisma.event.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { organization: true },
      }),
    ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-on-surface">
            Platform Overview
          </h1>
          <p className="mt-2 text-muted">
            Real-time metrics and administrative tasks.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/events">
            <Icon name="download" />
            Export Report
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total Runners"
          value={users.toLocaleString()}
          icon="directions_run"
        />
        <StatCard
          label="Active Organizers"
          value={organizations.toLocaleString()}
          icon="storefront"
        />
        <StatCard
          label="Registrations"
          value={registrations.toLocaleString()}
          icon="confirmation_number"
          hint={`${events} events total`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="card-elevated overflow-hidden lg:col-span-3">
          <div className="flex items-center justify-between border-b border-outline-variant/30 px-6 py-4">
            <h2 className="text-xl font-bold text-on-surface">
              Verification Queue
            </h2>
            <Badge variant="warning">{recentEvents.length} recent</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-surface-low text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-6 py-3 font-semibold">Event name</th>
                  <th className="px-4 py-3 font-semibold">Organizer</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentEvents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-8 text-center text-muted"
                    >
                      No events yet.
                    </td>
                  </tr>
                ) : (
                  recentEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="border-t border-outline-variant/25"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-on-surface">
                          {event.title}
                        </p>
                        <p className="text-xs text-muted">{event.distance}</p>
                      </td>
                      <td className="px-4 py-4 text-muted">
                        {event.organization.name}
                      </td>
                      <td className="px-4 py-4 text-muted">
                        {event.createdAt.toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/events/${event.id}`}>Review</Link>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card-elevated p-6 lg:col-span-2">
          <h2 className="text-xl font-bold text-on-surface">New Organizers</h2>
          <p className="mt-1 text-sm text-muted">Latest organizations</p>
          <div className="mt-5 space-y-4">
            {recentOrgs.length === 0 ? (
              <p className="text-sm text-muted">No organizations yet.</p>
            ) : (
              recentOrgs.map((org) => (
                <div
                  key={org.id}
                  className="flex items-center justify-between border-b border-outline-variant/25 pb-3 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-sm font-bold text-on-secondary-container">
                      {org.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-on-surface">{org.name}</p>
                      <p className="text-xs text-muted">
                        {org._count.events} events · {org._count.members}{" "}
                        members
                      </p>
                    </div>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
