"use client";

import { useActionState, useMemo, useState } from "react";
import {
  CheckCircle2,
  LockKeyhole,
  Search,
  ShieldCheck,
  UserPlus,
  UsersRound,
  UserX,
} from "lucide-react";
import {
  createUserAction,
  updateUserStatusAction,
  type CreateUserState,
  type UpdateUserStatusState,
} from "@/app/dashboard/users/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { ROLE_BADGE_CLASS, roleInitials } from "@/lib/auth/roles";
import { REQUESTABLE_ROLES, type PublicUser } from "@/lib/api/types";
import { cn, formatDate } from "@/lib/utils";

function StatusAction({ user }: { user: PublicUser }) {
  const [state, formAction, pending] = useActionState<UpdateUserStatusState, FormData>(
    updateUserStatusAction,
    undefined,
  );
  const nextStatus = user.status === "active" ? "suspended" : "active";

  return (
    <div className="flex flex-col items-end gap-1.5">
      <form action={formAction}>
        <input type="hidden" name="userId" value={user.id} />
        <input type="hidden" name="status" value={nextStatus} />
        <Button
          type="submit"
          size="sm"
          variant={user.status === "active" ? "secondary" : "primary"}
          loading={pending}
          className={
            user.status === "active"
              ? "border-danger/25 text-danger hover:border-danger hover:bg-danger-bg"
              : undefined
          }
        >
          {user.status === "active" ? (
            <UserX className="size-3.5" aria-hidden />
          ) : (
            <CheckCircle2 className="size-3.5" aria-hidden />
          )}
          {user.status === "active" ? "Suspend" : "Reactivate"}
        </Button>
      </form>
      {state?.status === "error" ? (
        <p role="alert" className="max-w-[220px] text-right text-[11px] font-medium text-danger">
          {state.message}
        </p>
      ) : state?.status === "success" ? (
        <p role="status" className="max-w-[220px] text-right text-[11px] font-medium text-success-strong">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

export function UsersManager({ users }: { users: PublicUser[] }) {
  const [createState, createAction, creating] = useActionState<CreateUserState, FormData>(
    createUserAction,
    undefined,
  );
  const [query, setQuery] = useState("");
  const createErrors = createState?.status === "error" ? createState.fieldErrors : undefined;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;
    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.role.toLowerCase().includes(term),
    );
  }, [query, users]);

  const activeCount = users.filter((user) => user.status === "active").length;
  const suspendedCount = users.filter((user) => user.status === "suspended").length;

  return (
    <div className="flex flex-col gap-5">
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total accounts", value: users.length, icon: UsersRound, tone: "bg-brand-50 text-brand" },
          { label: "Active", value: activeCount, icon: ShieldCheck, tone: "bg-success-bg text-success-strong" },
          { label: "Suspended", value: suspendedCount, icon: UserX, tone: "bg-danger-bg text-danger" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="flex items-center gap-4 rounded-3xl border border-border bg-white p-5 shadow-card">
              <span className={cn("grid size-11 place-items-center rounded-2xl", stat.tone)}>
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-2xl font-extrabold tracking-[-0.03em]">{stat.value}</p>
                <p className="text-xs font-semibold text-muted">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
        <section className="h-fit rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-brand-50 text-brand">
              <UserPlus className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight">Create an account manually</h2>
              <p className="text-xs text-muted">SuperAdmin only · requestable roles only</p>
            </div>
          </div>

          {createState?.status === "success" ? (
            <div role="status" className="mt-4 rounded-2xl border border-success/25 bg-success-bg px-4 py-3 text-sm font-medium text-success-strong">
              {createState.message}
            </div>
          ) : null}
          {createState?.status === "error" ? (
            <p role="alert" className="mt-4 rounded-2xl border border-danger/25 bg-danger-bg px-4 py-3 text-sm font-medium text-danger">
              {createState.message}
            </p>
          ) : null}

          <form action={createAction} className="mt-5 flex flex-col gap-4">
            <Input
              id="create-user-name"
              name="name"
              label="Full name"
              placeholder="e.g. Mona Hassan"
              required
              error={createErrors?.name?.[0]}
            />
            <Input
              id="create-user-email"
              name="email"
              label="Email address"
              type="email"
              placeholder="name@zetaaxis.com"
              required
              error={createErrors?.email?.[0]}
            />
            <Input
              id="create-user-phone"
              name="phone"
              label="Mobile number (optional)"
              type="tel"
              placeholder="01X XXXX XXXX"
              error={createErrors?.phone?.[0]}
            />
            <Select
              id="create-user-role"
              name="role"
              label="Role"
              defaultValue="User"
              required
              error={createErrors?.role?.[0]}
            >
              {REQUESTABLE_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </Select>
            <Input
              id="create-user-password"
              name="password"
              label="Initial password"
              type="password"
              placeholder="At least 8 characters with a number"
              autoComplete="new-password"
              required
              error={createErrors?.password?.[0]}
              hint="Account holder can change this from Profile & Security after signing in."
            />
            <Button type="submit" loading={creating} className="w-full">
              <UserPlus className="size-4" aria-hidden />
              Create account
            </Button>
            <p className="flex items-start gap-2 text-[11px] leading-5 text-muted">
              <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Another SuperAdmin cannot be created. The fixed SuperAdmin account is protected.
            </p>
          </form>
        </section>

        <section className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold tracking-tight">Accounts</h2>
              <p className="text-xs text-muted">
                {users.length} total · {activeCount} active
              </p>
            </div>
            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search accounts</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, email or role"
                className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted/80 focus:border-brand/45 focus:ring-2 focus:ring-brand/15"
              />
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
              <UsersRound className="mx-auto size-8 text-brand/50" aria-hidden />
              <p className="mt-3 text-sm font-semibold">No matching accounts</p>
              <p className="mt-1 text-xs text-muted">Try a different name, email or role.</p>
            </div>
          ) : (
            <ul className="mt-5 flex flex-col gap-3">
              {filtered.map((user) => (
                <li
                  key={user.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-surface/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy-deep text-xs font-bold text-white">
                      {roleInitials(user.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-foreground">{user.name}</p>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                            ROLE_BADGE_CLASS[user.role],
                          )}
                        >
                          {user.role}
                        </span>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-bold",
                            user.status === "active"
                              ? "border-success/25 bg-success-bg text-success-strong"
                              : "border-danger/25 bg-danger-bg text-danger",
                          )}
                        >
                          {user.status === "active" ? "Active" : "Suspended"}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-muted">{user.email}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {user.phone ? `${user.phone} · ` : ""}Joined {formatDate(user.createdAt)}
                        {user.organization ? ` · ${user.organization}` : ""}
                      </p>
                    </div>
                  </div>

                  {user.isFixedSuperAdmin || user.role === "SuperAdmin" ? (
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand/20 bg-brand-50 px-3 py-1.5 text-[11px] font-bold text-brand">
                      <ShieldCheck className="size-3.5" aria-hidden />
                      Protected account
                    </span>
                  ) : (
                    <StatusAction user={user} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
