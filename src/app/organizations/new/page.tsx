import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OrganizationForm } from "@/components/forms/org-form";
import { ensureLocalUser } from "@/lib/auth";

export default async function NewOrganizationPage() {
  await ensureLocalUser();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Register organization</h1>
        <p className="mt-2 text-zinc-600">
          Create your organizer profile so you can publish running events.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Organization details</CardTitle>
          <CardDescription>
            You will become the organization admin for this account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OrganizationForm />
        </CardContent>
      </Card>
    </div>
  );
}
