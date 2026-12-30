"use client";

import { useActionState, useMemo, useState } from "react";
import {
  Clock3,
  Mail,
  Phone,
  Search,
  Wrench,
} from "lucide-react";
import {
  updateServiceRequestStatusAction,
  type UpdateServiceRequestState,
} from "@/app/dashboard/service-requests/actions";
import { Button } from "@/components/ui/Button";
import {
  SERVICE_REQUEST_STATUS_CLASS,
  SERVICE_REQUEST_STATUS_LABELS,
} from "@/lib/auth/roles";
import {
  SERVICE_REQUEST_STATUSES,
  type ServiceRequestRecord,
  type ServiceRequestStatus,
} from "@/lib/api/types";
import { cn, formatDateTime } from "@/lib/utils";

function RequestStatusForm({ request }: { request: ServiceRequestRecord }) {
  const [state, formAction, pending] = useActionState<
    UpdateServiceRequestState,
    FormData
  >(updateServiceRequestStatusAction, undefined);
  const [status, setStatus] = useState<ServiceRequestStatus>(request.status);

  return (
    <div className="border-t border-border pt-4">
      <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <input type="hidden" name="requestId" value={request.requestId} />
        <div className="flex-1">
          <label
            htmlFor={`request-status-${request.requestId}`}
            className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted"
          >
            Review status
          </label>
          <select
            id={`request-status-${request.requestId}`}
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as ServiceRequestStatus)}
            className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-brand/45 focus:ring-2 focus:ring-brand/15"
          >
            {SERVICE_REQUEST_STATUSES.map((option) => (
              <option key={option} value={option}>
                {SERVICE_REQUEST_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" size="md" loading={pending} disabled={status === request.status}>
          Save status
        </Button>
      </form>
      {state?.status === "error" ? (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {state.message}
        </p>
      ) : state?.status === "success" ? (
        <p role="status" className="mt-2 text-xs font-medium text-success-strong">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

export function ServiceRequestsWorkspace({
  requests,
  canUpdate,
}: {
  requests: ServiceRequestRecord[];
  canUpdate: boolean;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ServiceRequestStatus>("all");

  const stats = useMemo(
    () => ({
      total: requests.length,
      open: requests.filter((request) => request.status !== "closed").length,
      newCount: requests.filter((request) => request.status === "new").length,
    }),
    [requests],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return requests.filter((request) => {
      if (statusFilter !== "all" && request.status !== statusFilter) return false;
      if (!term) return true;
      return (
        request.requestId.toLowerCase().includes(term) ||
        request.name.toLowerCase().includes(term) ||
        request.email?.toLowerCase().includes(term) ||
        request.description.toLowerCase().includes(term)
      );
    });
  }, [query, requests, statusFilter]);

  return (
    <div className="flex flex-col gap-5">
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total requests", value: stats.total, tone: "bg-brand-50 text-brand" },
          { label: "Open requests", value: stats.open, tone: "bg-info-bg text-info" },
          { label: "New / unreviewed", value: stats.newCount, tone: "bg-warning-bg text-warning-strong" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-border bg-white p-5 shadow-card">
            <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold", stat.tone)}>
              {stat.label}
            </span>
            <p className="mt-4 text-3xl font-extrabold tracking-[-0.03em]">{stat.value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-border bg-white p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {(["all", ...SERVICE_REQUEST_STATUSES] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatusFilter(value)}
                aria-pressed={statusFilter === value}
                className={cn(
                  "rounded-xl px-3 py-2 text-xs font-semibold transition-colors",
                  statusFilter === value
                    ? "bg-brand text-white"
                    : "bg-surface text-muted hover:text-foreground",
                )}
              >
                {value === "all" ? "All" : SERVICE_REQUEST_STATUS_LABELS[value]}
              </button>
            ))}
          </div>
          <label className="relative block w-full lg:w-72">
            <span className="sr-only">Search service requests</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reference, customer or brief"
              className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted/80 focus:border-brand/45 focus:ring-2 focus:ring-brand/15"
            />
          </label>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white p-10 text-center shadow-card">
          <Wrench className="mx-auto size-9 text-brand/50" aria-hidden />
          <h2 className="mt-3 text-base font-bold">No service requests to show</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Requests matching your role and filters will appear here.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {filtered.map((request) => (
            <li key={request.requestId} className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold">{request.requestId}</span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[11px] font-bold",
                        SERVICE_REQUEST_STATUS_CLASS[request.status],
                      )}
                    >
                      {SERVICE_REQUEST_STATUS_LABELS[request.status]}
                    </span>
                    <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">
                      {request.requestType === "custom_order" ? "Custom order" : "Service"} ·{" "}
                      {request.serviceId}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-sm font-bold text-foreground">{request.name}</h2>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="size-3.5" aria-hidden />
                      {request.phone}
                    </span>
                    {request.email ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="size-3.5" aria-hidden />
                        {request.email}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="size-3.5" aria-hidden />
                      {formatDateTime(request.createdAt)}
                    </span>
                    {request.quantity ? <span>Quantity: {request.quantity}</span> : null}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-border bg-surface p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  Request brief
                </p>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-ink-700">
                  {request.description}
                </p>
              </div>

              {canUpdate ? (
                <div className="mt-4">
                  <RequestStatusForm request={request} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
