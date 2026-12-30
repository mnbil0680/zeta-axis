import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  KeyRound,
  Package,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  Wrench,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import {
  ROLE_BADGE_CLASS,
  hasPermission,
  roleInitials,
} from "@/lib/auth/roles";
import type { AuthenticatedUser, DashboardSummary } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export function OverviewDashboard({
  user,
  summary,
  forbidden,
}: {
  user: AuthenticatedUser;
  summary: DashboardSummary;
  forbidden?: boolean;
}) {
  const stats = [
    summary.orders
      ? {
          label: "Orders",
          value: summary.orders.total,
          detail: `${summary.orders.active} active · ${summary.orders.delivered} delivered`,
          icon: Package,
          href: hasPermission(user, "orders:read") ? "/dashboard/orders" : undefined,
          tone: "bg-brand-50 text-brand",
        }
      : null,
    summary.serviceRequests
      ? {
          label: "Service requests",
          value: summary.serviceRequests.total,
          detail: `${summary.serviceRequests.open} still open`,
          icon: Wrench,
          href: hasPermission(user, "service_requests:read")
            ? "/dashboard/service-requests"
            : undefined,
          tone: "bg-info-bg text-info",
        }
      : null,
    summary.users
      ? {
          label: "User accounts",
          value: summary.users.total,
          detail: `${summary.users.active} active · ${summary.users.suspended} suspended`,
          icon: UsersRound,
          href: hasPermission(user, "users:manage") ? "/dashboard/users" : undefined,
          tone: "bg-success-bg text-success-strong",
        }
      : null,
    summary.users
      ? {
          label: "Pending requests",
          value: summary.users.pendingRequests,
          detail: "Waiting for SuperAdmin review",
          icon: ClipboardCheck,
          href: hasPermission(user, "account_requests:review")
            ? "/dashboard/account-requests"
            : undefined,
          tone: "bg-warning-bg text-warning-strong",
        }
      : null,
  ].filter(Boolean);

  const modules = [
    {
      title: "Account requests",
      description: "Approve or reject submitted access requests and issue one-time credentials.",
      href: "/dashboard/account-requests",
      icon: ClipboardCheck,
      show: hasPermission(user, "account_requests:review"),
      accent: "from-brand to-brand-bright",
    },
    {
      title: "Users & roles",
      description: "Create accounts manually, review role assignments and suspend access.",
      href: "/dashboard/users",
      icon: UsersRound,
      show: hasPermission(user, "users:manage"),
      accent: "from-[#1f8a5b] to-[#2e9642]",
    },
    {
      title: "Order operations",
      description: "Follow the order queue and update stage statuses allowed by your role.",
      href: "/dashboard/orders",
      icon: Package,
      show: hasPermission(user, "orders:read"),
      accent: "from-brand-blue to-[#5b8cf5]",
    },
    {
      title: "Service requests",
      description: "Review incoming briefs and keep customers informed through the pipeline.",
      href: "/dashboard/service-requests",
      icon: Wrench,
      show: hasPermission(user, "service_requests:read"),
      accent: "from-[#c96a05] to-warning",
    },
    {
      title: "Profile & security",
      description: "Change your password and review the permissions attached to your role.",
      href: "/dashboard/profile",
      icon: UserRound,
      show: true,
      accent: "from-navy-deep to-navy-800",
    },
  ].filter((module) => module.show);

  return (
    <div className="flex flex-col gap-6">
      {forbidden ? (
        <p
          role="alert"
          className="rounded-2xl border border-warning/30 bg-warning-bg px-4 py-3 text-sm font-medium text-warning-strong"
        >
          Your role does not have access to that page. Choose an available module below.
        </p>
      ) : null}

      {user.mustChangePassword ? (
        <div className="flex flex-col gap-3 rounded-3xl border border-warning/35 bg-warning-bg p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-warning-strong">
              <KeyRound className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-bold text-warning-strong">Change your temporary password</p>
              <p className="mt-0.5 text-sm text-warning-strong/80">
                Your account was created with a one-time password. Set a private password before
                continuing.
              </p>
            </div>
          </div>
          <Link href="/dashboard/profile?change=required" className={buttonStyles("primary", "md", "shrink-0")}>
            Secure account
          </Link>
        </div>
      ) : null}

      <section className="relative isolate overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#0e122a_0%,#181546_52%,#3d1e7a_100%)] p-6 text-white shadow-card sm:p-8">
        <span
          aria-hidden
          className="absolute -right-16 -top-20 size-72 rounded-full bg-brand/30 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
              <Sparkles className="size-3.5 text-brand-200" aria-hidden />
              Operations workspace
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Welcome back, {user.name}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/68">
              You are signed in as{" "}
              <span className="font-semibold text-white">{user.role}</span>. Your workspace shows
              only the tools and data your role can access.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href="/dashboard/profile" className={buttonStyles("onDark", "md")}>
                <ShieldCheck className="size-4" aria-hidden />
                Profile & security
              </Link>
              <Link
                href="/"
                className="inline-flex h-10 items-center gap-2 rounded-btn border border-white/20 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Visit storefront
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/8 p-3 pr-5 backdrop-blur">
            <span className="grid size-11 place-items-center rounded-full bg-white/12 text-sm font-bold">
              {roleInitials(user.name)}
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{user.email}</p>
              <span
                className={cn(
                  "mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold",
                  ROLE_BADGE_CLASS[user.role],
                )}
              >
                {user.role}
              </span>
            </div>
          </div>
        </div>
      </section>

      {stats.length > 0 ? (
        <section aria-label="Workspace statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            if (!stat) return null;
            const Icon = stat.icon;
            const content = (
              <div className="group flex h-full flex-col justify-between rounded-3xl border border-border bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand/25">
                <div className="flex items-start justify-between gap-3">
                  <span className={cn("grid size-11 place-items-center rounded-2xl", stat.tone)}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {stat.href ? (
                    <ArrowRight
                      className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                      aria-hidden
                    />
                  ) : null}
                </div>
                <div className="mt-5">
                  <p className="text-3xl font-extrabold tracking-[-0.03em]">{stat.value}</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{stat.label}</p>
                  <p className="mt-1 text-xs leading-5 text-muted">{stat.detail}</p>
                </div>
              </div>
            );
            return stat.href ? (
              <Link key={stat.label} href={stat.href} className="rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
                {content}
              </Link>
            ) : (
              <div key={stat.label}>{content}</div>
            );
          })}
        </section>
      ) : null}

      <section>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Your modules</h2>
            <p className="mt-0.5 text-sm text-muted">
              Shortcuts filtered to your role permissions.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-muted">
            <CheckCircle2 className="size-3.5 text-success" aria-hidden />
            {user.permissions.length} permissions active
          </span>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => {
            const Icon = module.icon;
            return (
              <Link
                key={module.href}
                href={module.href}
                className="group flex items-start gap-4 rounded-3xl border border-border bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                <span
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-sm",
                    module.accent,
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                    {module.title}
                    <ArrowRight
                      className="size-3.5 text-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                      aria-hidden
                    />
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-muted">
                    {module.description}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 rounded-3xl border border-border bg-white p-5 shadow-card sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand">
            <Clock3 className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-sm font-bold">Need help with your role?</h2>
            <p className="mt-0.5 text-xs leading-5 text-muted">
              Only SuperAdmin can create accounts or change access. Contact your SuperAdmin if a
              module is missing from your workspace.
            </p>
          </div>
        </div>
        <Link href="/dashboard/profile" className={buttonStyles("secondary", "md", "w-fit")}>
          View my permissions
        </Link>
      </section>
    </div>
  );
}
