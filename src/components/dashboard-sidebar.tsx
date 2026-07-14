"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { BrandLogo } from "@/components/brand-logo";
import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

export type SidebarNavItem = {
  href: string;
  label: string;
  icon: string;
  match?: "exact" | "prefix";
};

type DashboardSidebarProps = {
  title: string;
  subtitle: string;
  primaryAction?: { href: string; label: string };
  items: SidebarNavItem[];
};

export function DashboardSidebar({
  title,
  subtitle,
  primaryAction,
  items,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col bg-on-surface text-on-primary shadow-xl md:flex">
      <div className="flex flex-col items-center px-4 pb-6 pt-6">
        <div className="mb-4 w-full rounded-xl bg-surface-lowest px-3 py-2">
          <BrandLogo size="sm" href="/" />
        </div>
        <h2 className="text-center text-lg font-bold text-on-primary">{title}</h2>
        <p className="text-center text-sm text-surface-variant">{subtitle}</p>
        <div className="mt-3">
          <UserButton />
        </div>
      </div>

      {primaryAction ? (
        <div className="px-4 pb-6">
          <Link
            href={primaryAction.href}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold tracking-wide text-on-primary transition hover:bg-primary-container"
          >
            <Icon name="add" className="text-base" />
            {primaryAction.label}
          </Link>
        </div>
      ) : null}

      <nav className="flex-1 space-y-1 overflow-y-auto pb-4">
        {items.map((item) => {
          const active =
            item.match === "exact"
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              className={cn(
                "sidebar-nav-item text-sm font-semibold tracking-wide",
                active && "sidebar-nav-active",
              )}
            >
              <Icon name={item.icon} filled={active} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-1 border-t border-white/10 px-0 py-4">
        <Link href="/events" className="sidebar-nav-item text-sm font-semibold">
          <Icon name="help" />
          Help Center
        </Link>
        <Link href="/" className="sidebar-nav-item text-sm font-semibold">
          <Icon name="logout" />
          Back to site
        </Link>
      </div>
    </aside>
  );
}
