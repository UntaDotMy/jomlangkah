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

export default async function HomePage() {
  let upcoming: Array<{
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
    upcoming = await prisma.event.findMany({
      where: {
        status: EventStatus.PUBLISHED,
        startsAt: { gte: new Date() },
      },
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
      take: 6,
    });
  } catch {
    upcoming = [];
  }

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <Badge variant="secondary">Running events, simplified</Badge>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight">
          Create races. Join runs. Manage everything in one place.
        </h1>
        <p className="mt-4 max-w-2xl text-zinc-600">
          jomlangkah helps organizations host running events and lets runners
          discover and join them — with admin analytics for the platform.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/events">Browse events</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/organizations/new">Register organization</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/dashboard">Open dashboard</Link>
          </Button>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Upcoming events</h2>
          <Link href="/events" className="text-sm text-zinc-600 hover:text-zinc-900">
            View all
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No published events yet</CardTitle>
              <CardDescription>
                Once organizations publish events (and the database is connected),
                they will show up here.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((event) => (
              <Card key={event.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>{event.title}</CardTitle>
                      <CardDescription>{event.organization.name}</CardDescription>
                    </div>
                    <Badge variant="success">{event.distance}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-zinc-600">
                  <p>{event.location}</p>
                  <p>{event.startsAt.toLocaleString()}</p>
                  <p>
                    {event._count.registrations}/{event.capacity} joined
                  </p>
                  <Button asChild size="sm">
                    <Link href={`/events/${event.id}`}>View event</Link>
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
