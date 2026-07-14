import Link from "next/link";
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

export default async function OrgListPage() {
  const user = await ensureLocalUser();
  if (!user) {
    return null;
  }

  const memberships = await prisma.organizationMember.findMany({
    where: { userId: user.id },
    include: {
      organization: {
        include: {
          _count: { select: { events: true, members: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-on-surface">
            Organizations
          </h1>
          <p className="mt-2 text-muted">Organizations you can manage.</p>
        </div>
        <Button asChild>
          <Link href="/organizations/new">Register organization</Link>
        </Button>
      </div>

      {memberships.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No organizations</CardTitle>
            <CardDescription>
              Create an organization to start publishing events.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {memberships.map((membership) => (
            <Card key={membership.id}>
              <CardHeader>
                <CardTitle>{membership.organization.name}</CardTitle>
                <CardDescription>
                  {membership.organization._count.events} events ·{" "}
                  {membership.organization._count.members} members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild size="sm">
                  <Link href={`/dashboard/org/${membership.organizationId}`}>
                    Manage
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
