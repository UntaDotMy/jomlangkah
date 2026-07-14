import { auth } from "@clerk/nextjs/server";
import { AppShell } from "@/components/app-shell";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await auth.protect();
  return (
    <div className="flex min-h-screen bg-background text-on-background">
      <AppShell>{children}</AppShell>
    </div>
  );
}
