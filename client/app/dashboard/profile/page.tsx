import type { Metadata } from "next";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { ChangePasswordForm } from "@/components/dashboard/ChangePasswordForm";
import {
  PERMISSION_LABELS,
  ROLE_BADGE_CLASS,
  roleInitials,
} from "@/lib/auth/roles";
import { requireSession } from "@/lib/auth/session";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Profile & Security — ZetaAxis",
};

export default async function ProfilePage({ searchParams }: PageProps<"/dashboard/profile">) {
  const session = await requireSession("/dashboard/profile");
  const params = await searchParams;
  const forceChangePrompt = params.change === "required" || session.user.mustChangePassword;
  const user = session.user;

  return (
    <div className="flex flex-col gap-6">
      {forceChangePrompt ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-3xl border border-warning/40 bg-warning-bg p-5 text-warning-strong"
        >
          <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-bold">Password change required</p>
            <p className="mt-0.5 text-sm leading-6 text-warning-strong/85">
              You are using a temporary password created for your account. Choose a private
              password below before using the dashboard.
            </p>
          </div>
        </div>
      ) : null}

      <header className="rounded-[28px] border border-border bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,#5622ea,#9212f2)] text-xl font-bold text-white shadow-glow">
              {roleInitials(user.name)}
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                Account profile
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
                {user.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold",
                    ROLE_BADGE_CLASS[user.role],
                  )}
                >
                  <BadgeCheck className="size-3.5" aria-hidden />
                  {user.role}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-bold",
                    user.status === "active"
                      ? "border-success/25 bg-success-bg text-success-strong"
                      : "border-danger/25 bg-danger-bg text-danger",
                  )}
                >
                  {user.status === "active" ? "Active" : "Suspended"}
                </span>
                {user.isFixedSuperAdmin ? (
                  <span className="rounded-full border border-brand/25 bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand">
                    Fixed SuperAdmin account
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
          <h2 className="text-base font-bold tracking-tight">Account details</h2>
          <dl className="mt-4 grid gap-3 text-sm">
            <div className="flex items-start gap-3 rounded-2xl bg-surface p-3.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Email
                </dt>
                <dd className="mt-0.5 break-all font-medium text-foreground">{user.email}</dd>
              </div>
            </div>
            {user.phone ? (
              <div className="flex items-start gap-3 rounded-2xl bg-surface p-3.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                    Mobile
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">{user.phone}</dd>
                </div>
              </div>
            ) : null}
            {user.organization ? (
              <div className="flex items-start gap-3 rounded-2xl bg-surface p-3.5">
                <Building2 className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                    Organization
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">{user.organization}</dd>
                </div>
              </div>
            ) : null}
            <div className="flex items-start gap-3 rounded-2xl bg-surface p-3.5">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Account created
                </dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {formatDate(user.createdAt)}
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-6">
            <div className="flex items-center gap-2">
              <UserRound className="size-4 text-brand" aria-hidden />
              <h2 className="text-sm font-bold">Role permissions</h2>
            </div>
            <p className="mt-1 text-xs leading-5 text-muted">
              Permissions are assigned by role and enforced by the API on every request.
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {user.permissions.map((permission) => (
                <li
                  key={permission}
                  className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-700"
                >
                  {PERMISSION_LABELS[permission] ?? permission}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="h-fit rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
          <h2 className="text-base font-bold tracking-tight">Change password</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Use your current password to set a new one. Your session stays active after the
            change.
          </p>
          <div className="mt-5">
            <ChangePasswordForm />
          </div>
        </section>
      </div>
    </div>
  );
}
