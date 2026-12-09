import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Truck } from "lucide-react";
import { ClearCartOnMount } from "@/components/cart/ClearCartOnMount";
import { OrderSummaryCard } from "@/components/tracking/OrderSummaryCard";
import { buttonStyles } from "@/components/ui/button-styles";
import { orderRepository } from "@/lib/data/orders";
import { signOrderToken, verifyOrderToken } from "@/lib/domain/tokens";
import { formatDate } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

function ConfirmationSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16" aria-hidden>
      <div className="h-64 animate-pulse rounded-3xl bg-white" />
    </div>
  );
}

async function ConfirmationContent({
  params,
  searchParams,
}: Pick<PageProps<"/order/confirmation/[orderId]">, "params" | "searchParams">) {
  const [{ orderId }, query] = await Promise.all([params, searchParams]);
  const token = Array.isArray(query.t) ? query.t[0] : query.t;

  if (!verifyOrderToken(orderId, token)) notFound();

  const order = await orderRepository.findForTracking(orderId);
  if (!order) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <ClearCartOnMount />

      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-bg text-success">
          <CheckCircle2 className="size-8" aria-hidden />
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-success">
          Order received
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Thank you, {order.customer.name.split(" ")[0]}.
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
          Your order <span className="font-mono font-semibold text-foreground">#{order.orderId}</span>{" "}
          has been placed. We will call you on the number you provided to confirm the details.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
            <Truck className="size-5" aria-hidden />
          </span>
          <div className="text-sm">
            <p className="font-semibold text-foreground">
              Estimated delivery {formatDate(order.etaDate)}
            </p>
            <p className="text-muted">
              Shipping to {order.address.city}, {order.address.governorate}.
            </p>
          </div>
        </div>

        <OrderSummaryCard order={order} />
      </div>

      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
        <Link
          href={`/track/${order.orderId}?t=${signOrderToken(order.orderId)}`}
          className={buttonStyles("primary", "lg", "flex-1")}
        >
          Track your order
        </Link>
        <Link href="/store" className={buttonStyles("secondary", "lg", "flex-1")}>
          Continue shopping
        </Link>
      </div>

      <p className="mt-5 text-center text-[13px] text-muted">
        Lost this page? You can always find your order from the{" "}
        <Link href="/track" className="font-semibold text-brand hover:text-brand-700">
          order tracking page
        </Link>{" "}
        using your order ID and phone number.
      </p>
    </div>
  );
}

export default function OrderConfirmationPage(props: PageProps<"/order/confirmation/[orderId]">) {
  return (
    <main id="main" className="flex-1 bg-canvas">
      <Suspense fallback={<ConfirmationSkeleton />}>
        <ConfirmationContent params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
