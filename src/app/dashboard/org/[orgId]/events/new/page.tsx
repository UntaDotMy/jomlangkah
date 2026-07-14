import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EventForm } from "@/components/forms/event-form";
import { requireOrgMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function NewEventPage({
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
  });
  if (!organization) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-on-surface">
          Create New Race
        </h1>
        <p className="mt-2 text-muted">New event for {organization.name}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Event details</CardTitle>
          <CardDescription>
            Save as draft first, then publish when ready.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EventForm organizationId={orgId} mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
