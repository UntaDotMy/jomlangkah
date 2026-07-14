import { notFound } from "next/navigation";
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
  if (!organization) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-on-surface">
          Create New Race
        </h1>
        <p className="mt-2 text-muted">New event for {organization.name}</p>
      </div>
      <div className="card-elevated p-6">
        <h2 className="text-lg font-bold text-on-surface">Event details</h2>
        <p className="mt-1 text-sm text-muted">
          Save as draft first, then publish when ready.
        </p>
        <div className="mt-6">
          <EventForm organizationId={orgId} mode="create" />
        </div>
      </div>
    </div>
  );
}
