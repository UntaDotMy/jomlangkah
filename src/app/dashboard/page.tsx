import Link from "next/link";
import { RegistrationStatus } from "@prisma/client";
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

export default async function DashboardPage() {
  const user = await ensureLocalUser();
  if (!user) {
    return null;
  }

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
        event: {
          include: { organization: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-on-surface">
            Welcome back{user.name ? `, ${user.name}` : ""}.
          </h1>
          <p className="mt-2 text-muted">
            Here is your race and organization overview.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/events">Browse events</Link>
          </Button>
          <Button asChild>
            <Link href="/organizations/new">Register organization</Link>
          </Button>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-on-surface">Your organizations</h2>
        {memberships.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No organization yet</CardTitle>
              <CardDescription>
                Register an organization to create and manage events.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/organizations/new">Get started</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {memberships.map((membership) => (
              <Card key={membership.id}>
                <CardHeader>
                  <CardTitle>{membership.organization.name}</CardTitle>
                  <CardDescription>
                    Role: {membership.role.replace("_", " ")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild size="sm">
                    <Link href={`/dashboard/org/${membership.organizationId}`}>
                      Open org dashboard
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-on-surface">Your registrations</h2>
        {registrations.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No joined events yet</CardTitle>
              <CardDescription>
                Browse published events and join your first race.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid gap-4">
            {registrations.map((registration) => (
              <Card key={registration.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle>{registration.event.title}</CardTitle>
                    <CardDescription>
                      {registration.event.organization.name}
                    </CardDescription>
                  </div>
                  <Badge variant="success">Joined</Badge>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-3 text-sm text-zinc-600">
                  <p>{registration.event.startsAt.toLocaleString()}</p>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/events/${registration.eventId}`}>View</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
