"use client";

import { useActionState, useState } from "react";
import {
  Building2,
  Check,
  ClipboardCheck,
  Clock3,
  Copy,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  approveAccountRequestAction,
  rejectAccountRequestAction,
  type ApproveAccountRequestState,
  type RejectAccountRequestState,
} from "@/app/dashboard/account-requests/actions";
import { Button } from "@/components/ui/Button";
import {
  ACCOUNT_REQUEST_STATUS_LABELS,
  ROLE_BADGE_CLASS,
} from "@/lib/auth/roles";
import type { AccountRequest, AccountRequestStatus } from "@/lib/api/types";
import { cn, formatDateTime } from "@/lib/utils";

const STATUS_CLASS: Record<AccountRequestStatus, string> = {
  pending: "border-warning/30 bg-warning-bg text-warning-strong",
  approved: "border-success/25 bg-success-bg text-success-strong",
  rejected: "border-danger/25 bg-danger-bg text-danger",
};

type ApproveFormAction = (formData: FormData) => void;

function RequestReviewActions({
  request,
  approveAction,
  approving,
}: {
  request: AccountRequest;
  approveAction: ApproveFormAction;
  approving: boolean;
}) {
  const [rejectState, rejectAction, rejecting] = useActionState<
    RejectAccountRequestState,
    FormData
  >(rejectAccountRequestAction, undefined);

  return (
    <div className="mt-4 border-t border-border pt-4">
      {rejectState?.status === "error" ? (
        <p role="alert" className="mb-3 rounded-xl border border-danger/25 bg-danger-bg px-3 py-2 text-xs font-medium text-danger">
          {rejectState.message}
        </p>
      ) : null}
      {rejectState?.status === "success" ? (
        <p role="status" className="mb-3 rounded-xl border border-success/25 bg-success-bg px-3 py-2 text-xs font-medium text-success-strong">
          {rejectState.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
        <form action={approveAction} className="shrink-0">
          <input type="hidden" name="requestId" value={request.id} />
          <Button type="submit" size="md" loading={approving}>
            <Check className="size-4" aria-hidden />
            Approve & create account
          </Button>
        </form>
        <form
          action={rejectAction}
          className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center"
        >
          <input type="hidden" name="requestId" value={request.id} />
          <label htmlFor={`reject-note-${request.id}`} className="sr-only">
            Optional rejection note
          </label>
          <input
            id={`reject-note-${request.id}`}
            name="note"
            placeholder="Optional rejection note"
            maxLength={500}
            className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm outline-none placeholder:text-muted/80 focus:border-brand/45 focus:ring-2 focus:ring-brand/15"
          />
          <Button type="submit" variant="secondary" size="md" loading={rejecting}>
            <X className="size-4" aria-hidden />
            Reject
          </Button>
        </form>
      </div>
    </div>
  );
}

export function AccountRequestsManager({ requests }: { requests: AccountRequest[] }) {
  const [filter, setFilter] = useState<"all" | AccountRequestStatus>("all");
  const [approveState, approveAction, approving] = useActionState<
    ApproveAccountRequestState,
    FormData
  >(approveAccountRequestAction, undefined);
  const [copiedPassword, setCopiedPassword] = useState<string | null>(null);
  const copied =
    approveState?.status === "success" &&
    copiedPassword === approveState.temporaryPassword;
  const counts = {
    all: requests.length,
    pending: requests.filter((request) => request.status === "pending").length,
    approved: requests.filter((request) => request.status === "approved").length,
    rejected: requests.filter((request) => request.status === "rejected").length,
  };
  const filtered =
    filter === "all" ? requests : requests.filter((request) => request.status === filter);

  return (
    <div className="flex flex-col gap-5">
      {approveState?.status === "success" ? (
        <div className="rounded-3xl border border-success/30 bg-success-bg/60 p-4 shadow-card sm:p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-success-strong">
              <KeyRound className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-success-strong">Account created</p>
              <p className="mt-0.5 text-xs leading-5 text-success-strong/85">
                Share these one-time credentials with {approveState.account.name}. The
                password will not be shown again.
              </p>
              <dl className="mt-3 grid gap-2 rounded-xl border border-success/20 bg-white p-3 text-xs sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
                <dt className="font-semibold text-muted">Email</dt>
                <dd className="break-all font-mono font-semibold text-foreground">
                  {approveState.account.email}
                </dd>
                <dt className="font-semibold text-muted">Temporary password</dt>
                <dd className="flex flex-wrap items-center gap-2">
                  <code className="rounded-lg bg-surface px-2 py-1 font-mono text-sm font-bold text-foreground">
                    {approveState.temporaryPassword}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(approveState.temporaryPassword);
                      setCopiedPassword(approveState.temporaryPassword);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:border-brand/30 hover:text-brand"
                  >
                    {copied ? (
                      <Check className="size-3 text-success" aria-hidden />
                    ) : (
                      <Copy className="size-3" aria-hidden />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </dd>
              </dl>
            </div>
          </div>
        </div>
      ) : null}
      {approveState?.status === "error" ? (
        <p
          role="alert"
          className="rounded-2xl border border-danger/25 bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
        >
          {approveState.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-white p-2 shadow-card">
        {(["all", "pending", "approved", "rejected"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors",
              filter === value
                ? "bg-brand text-white shadow-sm"
                : "text-muted hover:bg-surface hover:text-foreground",
            )}
          >
            {value === "all"
              ? "All requests"
              : ACCOUNT_REQUEST_STATUS_LABELS[value]}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px]",
                filter === value ? "bg-white/20 text-white" : "bg-surface text-muted",
              )}
            >
              {counts[value]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white p-10 text-center shadow-card">
          <ClipboardCheck className="mx-auto size-9 text-brand/50" aria-hidden />
          <h2 className="mt-3 text-base font-bold">No account requests here</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            New requests submitted from the public form will appear in this review queue.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {filtered.map((request) => (
            <li
              key={request.id}
              className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-navy-deep text-sm font-bold text-white">
                    {request.fullName
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")
                      .toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold">{request.fullName}</h2>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          ROLE_BADGE_CLASS[request.requestedRole],
                        )}
                      >
                        {request.requestedRole}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          STATUS_CLASS[request.status],
                        )}
                      >
                        {ACCOUNT_REQUEST_STATUS_LABELS[request.status]}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="size-3.5" aria-hidden />
                        {request.email}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-3.5" aria-hidden />
                        {request.phone}
                      </span>
                      {request.organization ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="size-3.5" aria-hidden />
                          {request.organization}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted">
                  <Clock3 className="size-3.5" aria-hidden />
                  {formatDateTime(request.createdAt)}
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-border bg-surface p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  Reason for access
                </p>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-ink-700">
                  {request.reason}
                </p>
              </div>

              {request.status !== "pending" ? (
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-4 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-brand" aria-hidden />
                    Reviewed {formatDateTime(request.reviewedAt)}
                  </span>
                  {request.reviewNote ? <span>Note: {request.reviewNote}</span> : null}
                </div>
              ) : (
                <RequestReviewActions
                  request={request}
                  approveAction={approveAction}
                  approving={approving}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
