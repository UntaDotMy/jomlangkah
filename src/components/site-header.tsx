import Link from "next/link";
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/events", label: "Find Races" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/org", label: "Organizations" },
  { href: "/admin", label: "Admin" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/30 bg-surface-lowest/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex min-w-0 items-center gap-8">
          <BrandLogo size="md" priority />
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button size="sm">Get Started</Button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link href="/organizations/new">Create race</Link>
            </Button>
            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}
