import type { Metadata } from "next";
import { UsersManager } from "@/components/dashboard/UsersManager";
import { getUsers } from "@/lib/api/client";
import { requirePermission } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Users & Roles — ZetaAxis",
};

export default async function UsersPage() {
  const session = await requirePermission("users:manage", "/dashboard/users");
  const users = await getUsers(session.token);

  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-[28px] border border-border bg-white p-6 shadow-card sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Access control
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
          Users & roles
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          Accounts for operational roles are created only by the SuperAdmin — either manually
          here or by approving a submitted account request. The fixed SuperAdmin account is
          always active and cannot be suspended.
        </p>
      </header>

      <UsersManager users={users} />
    </div>
  );
}
