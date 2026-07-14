"use client";

import { usePathname } from "next/navigation";
import {
  DashboardSidebar,
  type SidebarNavItem,
} from "@/components/dashboard-sidebar";

type ShellConfig = {
  title: string;
  subtitle: string;
  primaryAction?: { href: string; label: string };
  items: SidebarNavItem[];
};

function resolveShell(pathname: string): ShellConfig {
  if (pathname.startsWith("/admin")) {
    return {
      title: "Event Manager",
      subtitle: "Admin Console",
      primaryAction: {
        href: "/organizations/new",
        label: "Create New Race",
      },
      items: [
        {
          href: "/admin",
          label: "Dashboard",
          icon: "dashboard",
          match: "exact",
        },
        { href: "/events", label: "Events", icon: "event" },
        { href: "/dashboard", label: "Participants", icon: "groups" },
        {
          href: "/dashboard/org",
          label: "Organizers",
          icon: "leaderboard",
        },
      ],
    };
  }

  if (pathname.startsWith("/dashboard/org")) {
    return {
      title: "Event Manager",
      subtitle: "Organizer Console",
      primaryAction: {
        href: "/organizations/new",
        label: "Create New Race",
      },
      items: [
        {
          href: "/dashboard/org",
          label: "Dashboard",
          icon: "dashboard",
          match: "prefix",
        },
        { href: "/events", label: "Events", icon: "event" },
        { href: "/dashboard", label: "Participants", icon: "groups" },
        { href: "/admin", label: "Results", icon: "leaderboard" },
      ],
    };
  }

  return {
    title: "JomLangkah",
    subtitle: "Participant Portal",
    primaryAction: { href: "/events", label: "Find Events" },
    items: [
      {
        href: "/dashboard",
        label: "Dashboard",
        icon: "dashboard",
        match: "exact",
      },
      { href: "/events", label: "Events", icon: "event" },
      {
        href: "/dashboard/org",
        label: "Organizations",
        icon: "corporate_fare",
      },
      { href: "/admin", label: "Admin", icon: "admin_panel_settings" },
    ],
  };
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const shell = resolveShell(pathname);

  return (
    <>
      <DashboardSidebar {...shell} />
      <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">{children}</div>
      </div>
    </>
  );
}
