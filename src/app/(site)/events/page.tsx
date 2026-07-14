import Link from "next/link";
import { EventStatus, RegistrationStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  let events: Array<{
    id: string;
    title: string;
    distance: string;
    location: string;
    startsAt: Date;
    capacity: number;
    organization: { name: string };
    _count: { registrations: number };
  }> = [];

  try {
    events = await prisma.event.findMany({
      where: { status: EventStatus.PUBLISHED },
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
      orderBy: { startsAt: "asc" },
    });
  } catch {
    events = [];
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-on-surface">
          Find Races
        </h1>
        <p className="mt-2 text-muted">
          Browse published running events and join when you are ready.
        </p>
      </div>

      {events.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No published events</CardTitle>
            <CardDescription>
              Organizations can publish events from their dashboard.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {events.map((event) => (
            <Card key={event.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{event.title}</CardTitle>
                  <CardDescription>
                    {event.organization.name} · {event.location}
                  </CardDescription>
                </div>
                <Badge variant="secondary">{event.distance}</Badge>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-muted">
                  <p>
                    {event.startsAt.toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  <p>
                    {event._count.registrations}/{event.capacity} joined
                  </p>
                </div>
                <Button asChild>
                  <Link href={`/events/${event.id}`}>View details</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
