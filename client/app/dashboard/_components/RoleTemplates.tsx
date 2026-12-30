import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MapPin,
  PackageCheck,
  Printer,
  Route,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";
import {
  ORDER_STATUS_CLASS,
  ORDER_STATUS_LABELS,
  ROLE_BADGE_CLASS,
  roleInitials,
} from "@/lib/auth/roles";
import type {
  AuthenticatedUser,
  DashboardSummary,
  OrderStatus,
  TrackedOrder,
} from "@/lib/api/types";
import { cn, formatDate, formatPrice } from "@/lib/utils";

type TemplateProps = {
  user: AuthenticatedUser;
  summary: DashboardSummary;
  orders: TrackedOrder[];
};

function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold",
        ORDER_STATUS_CLASS[status],
      )}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

function countStatus(orders: TrackedOrder[], statuses: OrderStatus[]) {
  return orders.filter((order) => statuses.includes(order.status)).length;
}

function OrderRow({ order }: { order: TrackedOrder }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-foreground">{order.orderId}</span>
          <StatusPill status={order.status} />
        </div>
        <p className="mt-1.5 truncate text-sm font-semibold text-foreground">
          {order.itemsSummary}
        </p>
        <p className="mt-1 text-xs text-muted">
          {order.customer.name} · {order.address.city}, {order.address.governorate} ·{" "}
          {formatDate(order.createdAt)}
        </p>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
        <span className="text-sm font-bold">{formatPrice(order.total)}</span>
        <span className="text-[11px] text-muted">ETA {formatDate(order.etaDate)}</span>
      </div>
    </li>
  );
}

function TemplateHero({
  eyebrow,
  title,
  description,
  user,
  gradient,
  icon: Icon,
}: {
  eyebrow: string;
  title: string;
  description: string;
  user: AuthenticatedUser;
  gradient: string;
  icon: typeof Boxes;
}) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden rounded-[28px] p-6 text-white shadow-card sm:p-8",
        gradient,
      )}
    >
      <span
        aria-hidden
        className="absolute -right-16 -top-20 size-72 rounded-full bg-white/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85">
            <Icon className="size-3.5" aria-hidden />
            {eyebrow}
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">{description}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/dashboard/orders" className={buttonStyles("onDark", "md")}>
              Open order queue
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/dashboard/profile"
              className="inline-flex h-10 items-center gap-2 rounded-btn border border-white/25 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Account settings
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 pr-5 backdrop-blur">
          <span className="grid size-11 place-items-center rounded-full bg-white/15 text-sm font-bold">
            {roleInitials(user.name)}
          </span>
          <div>
            <p className="text-sm font-semibold">{user.name}</p>
            <span
              className={cn(
                "mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold",
                ROLE_BADGE_CLASS[user.role],
              )}
            >
              {user.role} template
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function TemplateStat({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  hint: string;
  icon: typeof Boxes;
}) {
  return (
    <div className="rounded-3xl border border-border bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-2xl bg-brand-50 text-brand">
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
          Live
        </span>
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-[-0.03em]">{value}</p>
      <p className="mt-1 text-sm font-semibold">{label}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

export function SupplierTemplate({ user, summary, orders }: TemplateProps) {
  const activeOrders = orders.filter(
    (order) => !["delivered", "completed", "cancelled"].includes(order.status),
  );
  return (
    <div className="flex flex-col gap-6">
      <TemplateHero
        eyebrow="Supplier workspace · template"
        title={`Supply desk for ${user.name}`}
        description="A dedicated supplier workspace template for tracking stock requests, hand-offs and open orders. Order data below is live from your account; inventory modules are ready to connect."
        user={user}
        icon={Boxes}
        gradient="bg-[linear-gradient(125deg,#0f2b2a_0%,#12443d_50%,#1f6b56_100%)]"
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TemplateStat
          label="Open orders"
          value={summary.orders?.active ?? activeOrders.length}
          hint="Awaiting supply or hand-off"
          icon={Clock3}
        />
        <TemplateStat
          label="Total orders"
          value={summary.orders?.total ?? orders.length}
          hint="Visible in your workspace"
          icon={ClipboardList}
        />
        <TemplateStat
          label="Delivered"
          value={summary.orders?.delivered ?? countStatus(orders, ["delivered", "completed"])}
          hint="Completed order flow"
          icon={PackageCheck}
        />
        <TemplateStat
          label="Catalog status"
          value="Template"
          hint="Inventory module ready to connect"
          icon={Boxes}
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <section className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight">Recent orders</h2>
              <p className="mt-0.5 text-sm text-muted">Latest orders shared with suppliers.</p>
            </div>
            <Link href="/dashboard/orders" className={buttonStyles("ghost", "sm")}>
              View all
            </Link>
          </div>
          {orders.length > 0 ? (
            <ul className="mt-5 flex flex-col gap-3">
              {orders.slice(0, 6).map((order) => (
                <OrderRow key={order.orderId} order={order} />
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
              <Boxes className="mx-auto size-8 text-brand/60" aria-hidden />
              <p className="mt-3 text-sm font-semibold">No orders yet</p>
              <p className="mt-1 text-xs text-muted">
                New orders will appear here as soon as they enter the queue.
              </p>
            </div>
          )}
        </section>

        <div className="flex flex-col gap-5">
          <section className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
            <h2 className="text-base font-bold tracking-tight">Supply workflow</h2>
            <ol className="mt-4 flex flex-col gap-3">
              {[
                ["Confirm materials", "Check blanks, sizes and colours for each order."],
                ["Pack & hand off", "Prepare the batch and mark it ready for production."],
                ["Track dispatch", "Follow the order through to delivery."],
              ].map(([title, copy], index) => (
                <li key={title} className="flex gap-3 rounded-2xl bg-surface p-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">{copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-3xl border border-brand/15 bg-brand-50/60 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-brand">
              <ShieldCheck className="size-5" aria-hidden />
              <h2 className="text-sm font-bold">Template checklist</h2>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-5 text-ink-700">
              {[
                "Update your profile and password.",
                "Review the open order queue.",
                "Inventory and catalog sync will live here.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

export function PrintVendorTemplate({ user, summary, orders }: TemplateProps) {
  const columns: Array<{ title: string; hint: string; statuses: OrderStatus[] }> = [
    {
      title: "Design & queue",
      hint: "Received, confirmed or approved",
      statuses: ["received", "confirmed", "design_approved"],
    },
    {
      title: "In production",
      hint: "Printing and decoration",
      statuses: ["in_production"],
    },
    {
      title: "Quality & hand-off",
      hint: "Checking and ready to ship",
      statuses: ["quality_check", "ready_for_shipment"],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <TemplateHero
        eyebrow="Print vendor workspace · template"
        title="Production board"
        description="A print-floor template for moving jobs from approved artwork to quality check. Stage counts and order cards are live; production notes and press assignments are ready to connect."
        user={user}
        icon={Printer}
        gradient="bg-[linear-gradient(125deg,#1c123a_0%,#30185d_52%,#5b24b6_100%)]"
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TemplateStat
          label="In production"
          value={countStatus(orders, ["in_production"])}
          hint="Jobs on the press floor"
          icon={Printer}
        />
        <TemplateStat
          label="Quality check"
          value={countStatus(orders, ["quality_check"])}
          hint="Waiting for inspection"
          icon={CheckCircle2}
        />
        <TemplateStat
          label="Ready to ship"
          value={countStatus(orders, ["ready_for_shipment"])}
          hint="Hand-off queue"
          icon={PackageCheck}
        />
        <TemplateStat
          label="Open orders"
          value={summary.orders?.active ?? 0}
          hint="All active production work"
          icon={Clock3}
        />
      </section>

      <section className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Stage board</h2>
            <p className="mt-0.5 text-sm text-muted">
              Template columns for the production workflow. Update stages from the order queue.
            </p>
          </div>
          <Link href="/dashboard/orders" className={buttonStyles("primary", "md", "w-fit")}>
            Update production status
          </Link>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {columns.map((column) => {
            const jobs = orders.filter((order) => column.statuses.includes(order.status));
            return (
              <div key={column.title} className="rounded-2xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">{column.title}</h3>
                    <p className="mt-0.5 text-[11px] text-muted">{column.hint}</p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-brand shadow-sm">
                    {jobs.length}
                  </span>
                </div>
                <div className="mt-4 flex flex-col gap-3">
                  {jobs.length > 0 ? (
                    jobs.slice(0, 4).map((order) => (
                      <div key={order.orderId} className="rounded-2xl border border-border bg-white p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold">{order.orderId}</span>
                          <StatusPill status={order.status} />
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs font-semibold leading-5">
                          {order.itemsSummary}
                        </p>
                        <p className="mt-1.5 text-[11px] text-muted">
                          {order.customer.name} · ETA {formatDate(order.etaDate)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border bg-white/60 p-5 text-center text-xs text-muted">
                      No jobs in this stage.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 rounded-3xl border border-brand/15 bg-brand-50/60 p-5 sm:grid-cols-3 sm:p-6">
        {[
          ["1. Prepare artwork", "Confirm sizes, colours and placement before printing."],
          ["2. Print & cure", "Track press runs and decoration checks."],
          ["3. Quality check", "Inspect the batch and release it to delivery."],
        ].map(([title, copy]) => (
          <div key={title} className="rounded-2xl bg-white/75 p-4">
            <p className="text-sm font-bold text-foreground">{title}</p>
            <p className="mt-1 text-xs leading-5 text-muted">{copy}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export function DeliveryTemplate({ user, summary, orders }: TemplateProps) {
  const readyToShip = countStatus(orders, ["ready_for_shipment"]);
  const outForDelivery = countStatus(orders, ["out_for_delivery"]);
  const delivered = countStatus(orders, ["delivered", "completed"]);
  const deliveryOrders = orders.filter((order) =>
    ["ready_for_shipment", "out_for_delivery", "delivered", "completed"].includes(order.status),
  );

  return (
    <div className="flex flex-col gap-6">
      <TemplateHero
        eyebrow="Delivery workspace · template"
        title="Dispatch & delivery board"
        description="A dispatch template for coordinating ready shipments, active routes and completed deliveries. Live order data is connected; route planning and proof-of-delivery are ready to extend."
        user={user}
        icon={Truck}
        gradient="bg-[linear-gradient(125deg,#0b1c36_0%,#123167_52%,#1c58b8_100%)]"
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TemplateStat
          label="Ready to dispatch"
          value={readyToShip}
          hint="Packed orders waiting for pickup"
          icon={Boxes}
        />
        <TemplateStat
          label="Out for delivery"
          value={outForDelivery}
          hint="Currently on active routes"
          icon={Truck}
        />
        <TemplateStat
          label="Delivered"
          value={delivered}
          hint="Signed off at the doorstep"
          icon={PackageCheck}
        />
        <TemplateStat
          label="Open orders"
          value={summary.orders?.active ?? 0}
          hint="All orders in the workspace"
          icon={Clock3}
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <section className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight">Delivery queue</h2>
              <p className="mt-0.5 text-sm text-muted">
                Orders that are ready for dispatch or already on the road.
              </p>
            </div>
            <Link href="/dashboard/orders" className={buttonStyles("ghost", "sm")}>
              Open queue
            </Link>
          </div>
          {deliveryOrders.length > 0 ? (
            <ul className="mt-5 flex flex-col gap-3">
              {deliveryOrders.slice(0, 7).map((order) => (
                <li
                  key={order.orderId}
                  className="rounded-2xl border border-border bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold">{order.orderId}</span>
                    <StatusPill status={order.status} />
                  </div>
                  <p className="mt-2 text-sm font-semibold">{order.customer.name}</p>
                  <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-muted">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-blue" aria-hidden />
                    {order.address.line}, {order.address.city}, {order.address.governorate}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
              <Truck className="mx-auto size-8 text-brand-blue/60" aria-hidden />
              <p className="mt-3 text-sm font-semibold">No deliveries queued</p>
              <p className="mt-1 text-xs text-muted">
                Shipments ready for dispatch will appear here.
              </p>
            </div>
          )}
        </section>

        <div className="flex flex-col gap-5">
          <section className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
            <div className="flex items-center gap-2">
              <Route className="size-5 text-brand-blue" aria-hidden />
              <h2 className="text-base font-bold tracking-tight">Route template</h2>
            </div>
            <ol className="mt-4 flex flex-col gap-3">
              {[
                ["Pickup hub", "Collect packed orders from the production hub."],
                ["Sort by zone", "Group shipments by governorate and route."],
                ["Last-mile delivery", "Mark out for delivery, then delivered."],
              ].map(([title, copy], index) => (
                <li key={title} className="flex gap-3 rounded-2xl bg-surface p-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-blue text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">{copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-3xl border border-info/20 bg-info-bg/60 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-info">
              <ShieldCheck className="size-5" aria-hidden />
              <h2 className="text-sm font-bold">Delivery checklist</h2>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-5 text-ink-700">
              {[
                "Update statuses from the order queue.",
                "Route planning and driver assignment can plug in here.",
                "Keep your account password private and current.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
