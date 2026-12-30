import type { Metadata } from "next";
import { OrdersWorkspace } from "@/components/dashboard/OrdersWorkspace";
import { getOrders } from "@/lib/api/client";
import { allowedOrderStatuses } from "@/lib/auth/roles";
import { requirePermission } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Orders — ZetaAxis",
};

export default async function OrdersPage() {
  const session = await requirePermission("orders:read", "/dashboard/orders");
  const orders = await getOrders(session.token);
  const allowedStatuses = allowedOrderStatuses(session.user.permissions);
  const canUpdate = allowedStatuses.length > 0;

  const description =
    session.user.role === "User"
      ? "Only orders placed with your account email are shown here."
      : session.user.role === "PrintVendor"
        ? "Move approved jobs through production stages: design approved, in production and quality check."
        : session.user.role === "Delivery"
          ? "Update dispatch milestones: out for delivery, delivered and completed."
          : session.user.role === "Admin" || session.user.role === "SuperAdmin"
            ? "Monitor the full order queue and update any stage when needed."
            : "View the live order queue shared with your role.";

  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-[28px] border border-border bg-white p-6 shadow-card sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
          Order operations
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">Orders</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{description}</p>
        {!canUpdate && session.user.role !== "User" ? (
          <p className="mt-3 inline-flex rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold text-muted">
            Read-only view for {session.user.role}
          </p>
        ) : null}
      </header>

      <OrdersWorkspace orders={orders} allowedStatuses={allowedStatuses} />
    </div>
  );
}
