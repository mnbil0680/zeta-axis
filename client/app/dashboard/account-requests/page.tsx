import type { Metadata } from "next";
import { ClipboardCheck } from "lucide-react";
import { AccountRequestsManager } from "@/components/dashboard/AccountRequestsManager";
import { getAccountRequests } from "@/lib/api/client";
import { requirePermission } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Account Requests — ZetaAxis",
};

export default async function AccountRequestsPage() {
  const session = await requirePermission("account_requests:review", "/dashboard/account-requests");
  const requests = await getAccountRequests(session.token);
  const pending = requests.filter((request) => request.status === "pending").length;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 rounded-[28px] border border-border bg-white p-6 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
            SuperAdmin review
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
            Account requests
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Review submitted requests before any account is created. Approving a request creates
            the account and shows a one-time temporary password; rejecting closes the request
            without creating access.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-warning/25 bg-warning-bg px-4 py-3 text-warning-strong">
          <ClipboardCheck className="size-5" aria-hidden />
          <div>
            <p className="text-xl font-extrabold leading-none">{pending}</p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em]">
              Pending review
            </p>
          </div>
        </div>
      </header>

      <AccountRequestsManager requests={requests} />
    </div>
  );
}
