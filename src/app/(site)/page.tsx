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
    <div>
      {/* Hero — stitch landing */}
      <section className="relative overflow-hidden bg-inverse text-inverse-foreground">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(209,67,10,0.35), transparent 40%), radial-gradient(circle at 80% 30%, rgba(6,103,129,0.35), transparent 35%)",
          }}
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:py-28">
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Find Your Next Challenge.
            <br />
            Push Your Limits.
          </h1>
          <p className="mt-5 max-w-2xl text-base text-inverse-foreground/80 sm:text-lg">
            The premier platform for discovering, registering, and tracking
            high-performance running events across the region.
          </p>
          <div className="mt-8 flex w-full max-w-2xl flex-col gap-3 rounded-xl bg-surface-lowest p-2 shadow-xl sm:flex-row sm:items-center">
            <div className="flex-1 rounded-lg px-3 py-2 text-left text-sm text-muted">
              Search races, locations, or distance
            </div>
            <Button asChild size="lg" className="sm:shrink-0">
              <Link href="/events">Find Races</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured races */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-on-surface">
              Featured Races
            </h2>
            <p className="mt-2 text-muted">
              Top competitive events handpicked for performance athletes.
            </p>
          </div>
          <Link
            href="/events"
            className="text-sm font-semibold text-secondary hover:text-primary"
          >
            View All Events →
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No published events yet</CardTitle>
              <CardDescription>
                Once organizations publish events, they will show up here.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/organizations/new">Register organization</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard">Open dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <Card key={event.id} className="overflow-hidden">
                <div className="relative h-36 bg-gradient-to-br from-secondary/20 via-surface-container to-primary/20">
                  <div className="absolute left-3 top-3">
                    <Badge>Registration open</Badge>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">{event.title}</CardTitle>
                  <CardDescription>{event.organization.name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-muted">
                  <div className="space-y-1">
                    <p>
                      {event.startsAt.toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <p>{event.location}</p>
                    <p className="font-medium text-secondary">{event.distance}</p>
                    <p>
                      {event._count.registrations}/{event.capacity} joined
                    </p>
                  </div>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={`/events/${event.id}`}>View Details</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="border-y border-outline-variant/30 bg-surface-low">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-3xl font-bold tracking-tight">
            Streamlined for Performance
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                step: "1. Discover",
                body: "Filter through a curated list of premium events based on distance, terrain, and date.",
              },
              {
                step: "2. Register",
                body: "Seamless sign-up designed to get you on the starting list instantly.",
              },
              {
                step: "3. Track",
                body: "Access your dashboard, registrations, and organizer tools in one place.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-container text-secondary">
                  <span className="text-sm font-bold">
                    {item.step.split(".")[0]}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-on-surface">{item.step}</h3>
                <p className="mt-2 text-sm text-muted">{item.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/events">Browse events</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/organizations/new">Register organization</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
