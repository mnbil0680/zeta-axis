"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  Store,
  UserCog,
  UsersRound,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/dashboard/actions";
import { ROLE_BADGE_CLASS, hasAnyPermission, roleInitials } from "@/lib/auth/roles";
import type { AuthenticatedUser, Permission } from "@/lib/api/types";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  permissions?: Permission[];
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    description: "Workspace summary",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/account-requests",
    label: "Account Requests",
    description: "Review access requests",
    icon: ClipboardCheck,
    permissions: ["account_requests:review"],
  },
  {
    href: "/dashboard/users",
    label: "Users & Roles",
    description: "Create and manage accounts",
    icon: UsersRound,
    permissions: ["users:manage"],
  },
  {
    href: "/dashboard/orders",
    label: "Orders",
    description: "Track and update orders",
    icon: Package,
    permissions: ["orders:read"],
  },
  {
    href: "/dashboard/service-requests",
    label: "Service Requests",
    description: "Review customer briefs",
    icon: Wrench,
    permissions: ["service_requests:read"],
  },
  {
    href: "/dashboard/profile",
    label: "Profile & Security",
    description: "Password and permissions",
    icon: UserCog,
  },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardShell({
  user,
  children,
}: {
  user: AuthenticatedUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.permissions || hasAnyPermission(user, item.permissions),
  );
  const activeItem =
    visibleItems.find((item) => isActivePath(pathname, item.href)) ?? visibleItems[0];

  const navContent = (
    <>
      <div className="flex items-center justify-between px-5 pb-6 pt-5">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 rounded-xl text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          onClick={() => setMobileOpen(false)}
        >
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-bright text-lg font-extrabold shadow-glow">
            Z
          </span>
          <span>
            <span className="block text-base font-extrabold tracking-[-0.03em]">ZetaAxis</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
              Workspace
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="grid size-9 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1 px-3">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = isActivePath(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
                active
                  ? "bg-white/12 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                  : "text-white/62 hover:bg-white/7 hover:text-white",
              )}
            >
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-xl transition-colors",
                  active
                    ? "bg-gradient-to-br from-brand to-brand-bright text-white"
                    : "bg-white/7 text-white/60 group-hover:text-white",
                )}
              >
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{item.label}</span>
                <span className="block truncate text-[11px] text-white/42">
                  {item.description}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="m-3 rounded-2xl border border-white/10 bg-white/6 p-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/12 text-xs font-bold text-white">
            {roleInitials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-[11px] text-white/45">{user.email}</p>
          </div>
        </div>
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 px-3 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/8 hover:text-white"
        >
          <Store className="size-3.5" aria-hidden />
          Visit storefront
        </Link>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f6f5fc] text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[268px] flex-col overflow-y-auto bg-[linear-gradient(180deg,#0e122a_0%,#14153d_55%,#1c174a_100%)] lg:flex">
        {navContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="absolute inset-0 bg-navy-deep/55 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-[min(310px,88vw)] flex-col overflow-y-auto bg-[linear-gradient(180deg,#0e122a_0%,#14153d_55%,#1c174a_100%)] shadow-float">
            {navContent}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-20 border-b border-border/80 bg-white/85 backdrop-blur-xl">
          <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-white text-ink-700 hover:border-brand/30 hover:text-brand lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-brand">
                {activeItem?.label ?? "Dashboard"}
              </p>
              <p className="hidden truncate text-xs text-muted sm:block">
                {activeItem?.description ?? "ZetaAxis operations"}
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span
                className={cn(
                  "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold sm:inline-flex",
                  ROLE_BADGE_CLASS[user.role],
                )}
              >
                <ShieldCheck className="size-3" aria-hidden />
                {user.role}
              </span>
              <div className="hidden text-right md:block">
                <p className="max-w-[180px] truncate text-sm font-semibold">{user.name}</p>
                <p className="max-w-[180px] truncate text-[11px] text-muted">{user.email}</p>
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-navy-deep text-xs font-bold text-white md:hidden">
                {roleInitials(user.name)}
              </span>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-ink-700 transition-colors hover:border-danger/30 hover:bg-danger-bg hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35"
                >
                  <LogOut className="size-3.5" aria-hidden />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </div>
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
