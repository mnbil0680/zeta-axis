import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, BellRing, Package, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { EtaCard } from "@/components/tracking/EtaCard";
import { JourneyTrack } from "@/components/tracking/JourneyTrack";
import { LiveMapCard } from "@/components/tracking/LiveMapCard";
import { OrderSummaryCard } from "@/components/tracking/OrderSummaryCard";
import { StatusTimeline } from "@/components/tracking/StatusTimeline";
import { SupportTiles } from "@/components/tracking/SupportTiles";
import { StatusChip } from "@/components/ui/Badge";
import { orderRepository } from "@/lib/data/orders";
import { getSiteSettings } from "@/lib/data/catalog";
import { buildTimeline, STATUS_META } from "@/lib/domain/status";
import { verifyOrderToken } from "@/lib/domain/tokens";
import { formatDateTime } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = {
  title: "Your order journey",
  robots: { index: false, follow: false },
};

function TrackingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6" aria-hidden>
      <div className="h-72 animate-pulse rounded-panel bg-white" />
    </div>
  );
}

async function TrackingContent({
  params,
  searchParams,
}: Pick<PageProps<"/track/[orderId]">, "params" | "searchParams">) {
  const [{ orderId }, query] = await Promise.all([params, searchParams]);
  const token = Array.isArray(query.t) ? query.t[0] : query.t;

  if (!verifyOrderToken(orderId, token)) notFound();

  const [order, settings] = await Promise.all([
    orderRepository.findForTracking(orderId),
    getSiteSettings(),
  ]);
  if (!order) notFound();

  const steps = buildTimeline(order.orderType, order.status, order.timestamps);
  const meta = STATUS_META[order.status];

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/track"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Track another order
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-[11px] font-semibold text-brand">
          <BellRing className="size-3.5" aria-hidden />
          Updates appear here as your order moves
        </span>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[338px_minmax(0,1fr)]">
        <div className="flex flex-col gap-5 lg:sticky lg:top-20">
          <OrderSummaryCard order={order} />

          <section
            aria-labelledby="timeline-heading"
            className="rounded-panel border border-card-line bg-white p-5 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="timeline-heading" className="text-[16px] font-extrabold tracking-tight">
                Order Progress
              </h2>
              <span className="text-[11px] font-medium text-muted">
                Updated{" "}
                {formatDateTime(
                  Object.values(order.timestamps).filter(Boolean).sort().at(-1) ?? order.createdAt,
                )}
              </span>
            </div>
            <div className="mt-5">
              <StatusTimeline steps={steps} />
            </div>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <section
            aria-labelledby="tracking-heading"
            className="rounded-panel border border-card-line bg-white p-5 shadow-card sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h1
                id="tracking-heading"
                className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink-950 sm:text-[36px]"
              >
                Your Creation&apos;s{" "}
                <span className="bg-[linear-gradient(90deg,#5622EA_0%,#A13CF6_100%)] bg-clip-text text-transparent">
                  Journey
                </span>
              </h1>
              <StatusChip label={meta.label} tone={meta.tone} />
            </div>
            <div className="mt-5">
              <JourneyTrack steps={steps} />
            </div>
          </section>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
            <section
              aria-labelledby="live-update-heading"
              className="relative isolate flex h-full flex-col overflow-hidden rounded-panel bg-[linear-gradient(115deg,#0E122A_0%,#241E58_58%,#4B1F8F_100%)] p-6 text-white shadow-card"
            >
              <span
                aria-hidden
                className="absolute -right-12 -top-12 size-48 rounded-full bg-brand/30 blur-3xl"
              />
              <Package
                aria-hidden
                className="pointer-events-none absolute -bottom-8 -right-4 size-44 text-white/[0.07] sm:size-52"
              />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/80 backdrop-blur">
                <Sparkles className="size-3" aria-hidden />
                Live update
              </span>
              <h2 id="live-update-heading" className="mt-3 text-xl font-bold sm:text-2xl">
                {meta.label}
              </h2>
              <p className="mt-1.5 max-w-lg text-sm leading-6 text-white/70">{meta.description}</p>
              <div className="mt-auto grid grid-cols-3 gap-2 pt-5">
                {["Design", "Production", "Delivery"].map((label, index) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 backdrop-blur"
                  >
                    <p className="text-[10px] uppercase tracking-[0.14em] text-white/45">
                      {label}
                    </p>
                    <p className="mt-1 text-[12px] font-semibold text-white/85">
                      {index === 0 ? "Approved" : index === 1 ? "In progress" : "On the way"}
                    </p>
                  </div>
                ))}
              </div>
              {order.status === "cancelled" ? (
                <p className="mt-4 rounded-xl border border-danger/40 bg-danger/15 px-3 py-2 text-sm font-medium text-white">
                  This order has been cancelled. Contact support if you need help.
                </p>
              ) : null}
            </section>

            <div className="flex flex-col gap-4">
              <EtaCard etaDate={order.etaDate} status={order.status} />
              <LiveMapCard city={order.address.city} status={order.status} />
            </div>
          </div>

          <section aria-labelledby="help-heading">
            <h2
              id="help-heading"
              className="mb-3 text-[13px] font-bold uppercase tracking-[0.14em] text-muted"
            >
              Need a hand?
            </h2>
            <SupportTiles order={order} settings={settings} />
          </section>

          <p className="text-center text-[12px] text-muted">
            Deliveries are handled by our courier partners. Status updates are refreshed from our
            operations team.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function TrackingPage(props: PageProps<"/track/[orderId]">) {
  return (
    <main id="main" className="flex-1 bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Track order", href: "/track" }, { label: "Order journey" }]} />
      </div>
      <Suspense fallback={<TrackingSkeleton />}>
        <TrackingContent params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
