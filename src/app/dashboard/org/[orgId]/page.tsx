import Link from "next/link";
import { notFound } from "next/navigation";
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

  if (!organization) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-on-surface">
            {organization.name}
          </h1>
          <p className="mt-2 max-w-2xl text-muted">
            {organization.description || "Organization dashboard"}
          </p>
        </div>
        <Button asChild>
          <Link href={`/dashboard/org/${orgId}/events/new`}>
            Create New Race
          </Link>
        </Button>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-on-surface">Active Races</h2>
        {organization.events.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No events yet</CardTitle>
              <CardDescription>
                Create your first running event for this organization.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid gap-4">
            {organization.events.map((event) => (
              <Card key={event.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle>{event.title}</CardTitle>
                    <CardDescription>
                      {event.startsAt.toLocaleString()} · {event.location}
                    </CardDescription>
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
                </CardHeader>
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-zinc-600">
                    {event._count.registrations}/{event.capacity} participants ·{" "}
                    {event.distance}
                  </p>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/org/${orgId}/events/${event.id}`}>
                      Manage
                    </Link>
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
