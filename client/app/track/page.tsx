import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { OrderLookupForm } from "@/components/tracking/OrderLookupForm";

export const metadata: Metadata = {
  title: "Track your order",
  description:
    "Follow your ZetaAxis order from design approval to delivery using your order ID and phone number.",
};

export default function TrackPage() {
  return (
    <main id="main" className="flex-1 bg-canvas">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
        <Breadcrumbs items={[{ label: "Track order" }]} />

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
              <PackageSearch className="size-3.5" aria-hidden />
              Your creation&apos;s journey
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Where is my order?
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted">
              Enter your order ID and the mobile number you used at checkout to see live status,
              delivery estimates and what happens next.
            </p>
            <ol className="mt-6 flex flex-col gap-2 text-[13px] text-muted">
              <li>1. Find your order ID on the confirmation page.</li>
              <li>2. Enter the same mobile number you checked out with.</li>
              <li>3. Follow every step from production to your doorstep.</li>
            </ol>
          </div>

          <div className="rounded-3xl border border-border bg-white p-5 shadow-card sm:p-6">
            <h2 className="text-lg font-bold tracking-tight text-foreground">Order lookup</h2>
            <p className="mt-1 text-sm text-muted">
              For your privacy, both details must match the order.
            </p>
            <div className="mt-5">
              <OrderLookupForm />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
