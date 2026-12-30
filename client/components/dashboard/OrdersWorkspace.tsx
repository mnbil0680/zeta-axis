"use client";

import { useActionState, useMemo, useState } from "react";
import {
  CalendarClock,
  MapPin,
  Package,
  Phone,
  Search,
  UserRound,
} from "lucide-react";
import {
  updateOrderStatusAction,
  type UpdateOrderState,
} from "@/app/dashboard/orders/actions";
import { Button } from "@/components/ui/Button";
import {
  ORDER_STATUS_CLASS,
  ORDER_STATUS_LABELS,
} from "@/lib/auth/roles";
import type { OrderStatus, TrackedOrder } from "@/lib/api/types";
import { cn, formatDate, formatPrice, maskPhone } from "@/lib/utils";

function OrderStatusForm({
  order,
  allowedStatuses,
}: {
  order: TrackedOrder;
  allowedStatuses: OrderStatus[];
}) {
  const [state, formAction, pending] = useActionState<UpdateOrderState, FormData>(
    updateOrderStatusAction,
    undefined,
  );
  const [status, setStatus] = useState("");

  return (
    <div className="border-t border-border pt-4">
      <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <input type="hidden" name="orderId" value={order.orderId} />
        <div className="flex-1">
          <label
            htmlFor={`status-${order.orderId}`}
            className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted"
          >
            Update status
          </label>
          <select
            id={`status-${order.orderId}`}
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            required
            className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-brand/45 focus:ring-2 focus:ring-brand/15"
          >
            <option value="">Select next status…</option>
            {allowedStatuses.map((option) => (
              <option key={option} value={option}>
                {ORDER_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" size="md" loading={pending} disabled={!status}>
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

export function OrdersWorkspace({
  orders,
  allowedStatuses,
}: {
  orders: TrackedOrder[];
  allowedStatuses: OrderStatus[];
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "done">("all");
  const canUpdate = allowedStatuses.length > 0;

  const stats = useMemo(() => {
    const active = orders.filter(
      (order) => !["delivered", "completed", "cancelled"].includes(order.status),
    ).length;
    const delivered = orders.filter((order) =>
      ["delivered", "completed"].includes(order.status),
    ).length;
    return { total: orders.length, active, delivered };
  }, [orders]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesTerm =
        !term ||
        order.orderId.toLowerCase().includes(term) ||
        order.customer.name.toLowerCase().includes(term) ||
        order.customer.email?.toLowerCase().includes(term) ||
        order.itemsSummary.toLowerCase().includes(term);
      if (!matchesTerm) return false;
      if (statusFilter === "active") {
        return !["delivered", "completed", "cancelled"].includes(order.status);
      }
      if (statusFilter === "done") {
        return ["delivered", "completed", "cancelled"].includes(order.status);
      }
      return true;
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="flex flex-col gap-5">
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total orders", value: stats.total, tone: "bg-brand-50 text-brand" },
          { label: "Active orders", value: stats.active, tone: "bg-info-bg text-info" },
          { label: "Delivered", value: stats.delivered, tone: "bg-success-bg text-success-strong" },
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
            {(
              [
                ["all", "All"],
                ["active", "Active"],
                ["done", "Completed"],
              ] as const
            ).map(([value, label]) => (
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
                {label}
              </button>
            ))}
          </div>
          <label className="relative block w-full lg:w-72">
            <span className="sr-only">Search orders</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search order, customer or item"
              className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted/80 focus:border-brand/45 focus:ring-2 focus:ring-brand/15"
            />
          </label>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white p-10 text-center shadow-card">
          <Package className="mx-auto size-9 text-brand/50" aria-hidden />
          <h2 className="mt-3 text-base font-bold">No orders to show</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Orders matching your role and filters will appear here.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {filtered.map((order) => (
            <li key={order.orderId} className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-foreground">
                      {order.orderId}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[11px] font-bold",
                        ORDER_STATUS_CLASS[order.status],
                      )}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                    <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">
                      {order.orderType === "custom" ? "Custom" : "Ready made"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-foreground">
                    {order.itemsSummary}
                  </p>
                  <div className="mt-3 grid gap-2 text-xs text-muted sm:grid-cols-2">
                    <span className="inline-flex items-center gap-1.5">
                      <UserRound className="size-3.5" aria-hidden />
                      {order.customer.name}
                      {order.customer.email ? ` · ${order.customer.email}` : ""}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="size-3.5" aria-hidden />
                      {maskPhone(order.customer.phone)}
                    </span>
                    <span className="inline-flex items-start gap-1.5">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      {order.address.line}, {order.address.city}, {order.address.governorate}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="size-3.5" aria-hidden />
                      Placed {formatDate(order.createdAt)} · ETA {formatDate(order.etaDate)}
                    </span>
                  </div>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-xl font-extrabold tracking-[-0.03em]">
                    {formatPrice(order.total)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {order.lines.length} {order.lines.length === 1 ? "item" : "items"}
                  </p>
                </div>
              </div>

              {canUpdate ? (
                <div className="mt-4">
                  <OrderStatusForm order={order} allowedStatuses={allowedStatuses} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
