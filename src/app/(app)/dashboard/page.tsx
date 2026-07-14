import Link from "next/link";
import { RegistrationStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icon";
import { StatCard } from "@/components/stat-card";
import { ensureLocalUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await ensureLocalUser();
  if (!user) return null;

  const [memberships, registrations] = await Promise.all([
    prisma.organizationMember.findMany({
      where: { userId: user.id },
      include: { organization: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.registration.findMany({
      where: {
        userId: user.id,
        status: RegistrationStatus.CONFIRMED,
      },
      include: {
        event: { include: { organization: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const upcoming = registrations
    .filter((r) => r.event.startsAt >= new Date())
    .slice(0, 4);
  const past = registrations
    .filter((r) => r.event.startsAt < new Date())
    .slice(0, 5);
  const firstName = user.name?.split(" ")[0];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-on-surface">
          Welcome back{firstName ? `, ${firstName}` : ""}.
        </h1>
        <p className="mt-2 text-muted">
          Here is your training and race overview.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-elevated p-6 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-on-surface">
                Race registrations
              </h2>
              <p className="mt-1 text-sm text-muted">
                Confirmed entries on JomLangkah
              </p>
            </div>
            <p className="text-3xl font-extrabold text-primary">
              {registrations.length}
            </p>
          </div>
          <div className="mt-6 h-3 overflow-hidden rounded-full bg-surface-container">
            <div
              className="h-full rounded-full bg-primary"
              style={{
                width: `${Math.min(100, Math.max(8, registrations.length * 12))}%`,
              }}
            />
          </div>
        </div>

        <div className="card-elevated bg-on-surface p-6 text-on-primary">
          <h2 className="text-xl font-bold">Quick Actions</h2>
          <div className="mt-5 space-y-3">
            <Button asChild className="w-full justify-center" size="lg">
              <Link href="/events">
                <Icon name="search" />
                Find Events
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full justify-center border-white/30 bg-transparent text-on-primary hover:bg-white/10"
            >
              <Link href="/organizations/new">
                <Icon name="add_business" />
                Register organization
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-on-surface">Upcoming Races</h2>
          <Link href="/events" className="text-sm font-semibold text-secondary">
            View All
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="card-elevated p-8 text-center">
            <p className="text-muted">No upcoming races yet.</p>
            <Button asChild className="mt-4">
              <Link href="/events">Browse events</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {upcoming.map((registration) => (
              <div
                key={registration.id}
                className="card-elevated overflow-hidden"
              >
                <div className="relative h-36 bg-gradient-to-br from-secondary/25 via-surface-container to-primary/20">
                  <div className="absolute right-3 top-3">
                    <Badge variant="success">Registered</Badge>
                  </div>
                </div>
                <div className="space-y-3 p-5">
                  <h3 className="text-lg font-bold text-on-surface">
                    {registration.event.title}
                  </h3>
                  <div className="space-y-1 text-sm text-muted">
                    <p className="flex items-center gap-2">
                      <Icon name="calendar_month" className="text-base" />
                      {registration.event.startsAt.toLocaleDateString()}
                    </p>
                    <p className="flex items-center gap-2">
                      <Icon name="location_on" className="text-base" />
                      {registration.event.location}
                    </p>
                    <p className="flex items-center gap-2">
                      <Icon name="directions_run" className="text-base" />
                      {registration.event.distance}
                    </p>
                  </div>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={`/events/${registration.eventId}`}>
                      View Details
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card-elevated p-6">
          <h2 className="text-xl font-bold text-on-surface">
            Your organizations
          </h2>
          <div className="mt-4 space-y-3">
            {memberships.length === 0 ? (
              <p className="text-sm text-muted">
                No organization yet. Register one to host races.
              </p>
            ) : (
              memberships.map((membership) => (
                <div
                  key={membership.id}
                  className="flex items-center justify-between border-b border-outline-variant/30 py-3 last:border-0"
                >
                  <div>
                    <p className="font-semibold text-on-surface">
                      {membership.organization.name}
                    </p>
                    <p className="text-xs text-muted">{membership.role}</p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/org/${membership.organizationId}`}>
                      Manage
                    </Link>
                  </Button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="card-elevated p-6">
          <h2 className="text-xl font-bold text-on-surface">Recent Results</h2>
          <div className="mt-4 space-y-3">
            {past.length === 0 ? (
              <p className="text-sm text-muted">
                Past race results will appear here after event dates pass.
              </p>
            ) : (
              past.map((registration) => (
                <div
                  key={registration.id}
                  className="flex items-center justify-between border-b border-outline-variant/30 py-3 last:border-0"
                >
                  <div>
                    <p className="font-semibold text-on-surface">
                      {registration.event.title}
                    </p>
                    <p className="text-xs text-muted">
                      {registration.event.startsAt.toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-secondary">
                    Joined
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Joined races"
          value={registrations.length}
          icon="emoji_events"
        />
        <StatCard
          label="Organizations"
          value={memberships.length}
          icon="corporate_fare"
        />
        <StatCard
          label="Upcoming"
          value={upcoming.length}
          icon="event_upcoming"
        />
      </div>
    </div>
  );
}
