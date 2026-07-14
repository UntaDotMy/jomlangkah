import Link from "next/link";
import { PlatformRole, RegistrationStatus } from "@prisma/client";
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

export default async function AdminPage() {
  const user = await ensureLocalUser();

  if (!user || user.role !== PlatformRole.PLATFORM_ADMIN) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Admin access required</CardTitle>
          <CardDescription>
            Your account does not have the platform admin role.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-zinc-600">
          <p>
            To promote yourself during setup, set your user row{" "}
            <code className="rounded bg-zinc-100 px-1">role</code> to{" "}
            <code className="rounded bg-zinc-100 px-1">PLATFORM_ADMIN</code>{" "}
            in Neon / Prisma Studio after first sign-in.
          </p>
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        </CardContent>
      </Card>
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

  const metrics = [
    { label: "Users", value: users },
    { label: "Organizations", value: organizations },
    { label: "Events", value: events },
    { label: "Registrations", value: registrations },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-on-surface">
          Platform Overview
        </h1>
        <p className="mt-2 text-muted">
          Real-time metrics and administrative tasks.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle className="text-3xl">{metric.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent organizations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentOrgs.length === 0 ? (
              <p className="text-sm text-zinc-500">No organizations yet.</p>
            ) : (
              recentOrgs.map((org) => (
                <div
                  key={org.id}
                  className="flex items-center justify-between border-b border-zinc-100 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium">{org.name}</p>
                    <p className="text-zinc-500">
                      {org._count.events} events · {org._count.members} members
                    </p>
                  </div>
                  <Badge variant="secondary">{org.slug}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent events</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentEvents.length === 0 ? (
              <p className="text-sm text-zinc-500">No events yet.</p>
            ) : (
              recentEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between border-b border-zinc-100 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium">{event.title}</p>
                    <p className="text-zinc-500">{event.organization.name}</p>
                  </div>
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
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
