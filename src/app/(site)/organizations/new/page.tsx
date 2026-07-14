import { OrganizationForm } from "@/components/forms/org-form";
import { ensureLocalUser } from "@/lib/auth";

export default async function NewOrganizationPage() {
  await ensureLocalUser();

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-on-surface">
          Register organization
        </h1>
        <p className="mt-2 text-muted">
          Create your organizer profile so you can publish running events.
        </p>
      </div>
      <div className="card-elevated p-6">
        <h2 className="text-lg font-bold text-on-surface">
          Organization details
        </h2>
        <p className="mt-1 text-sm text-muted">
          You will become the organization admin for this account.
        </p>
        <div className="mt-6">
          <OrganizationForm />
        </div>
      </div>
    </div>
  );
}
