import Link from "next/link";
import { marketplaceItems } from "@/components/layout/navbar/nav-config";

export const metadata = {
  title: "Marketplace · Zeta Axis",
  description: "Browse new arrivals, best sellers, deals, collections and gift cards.",
};

export default function MarketplacePage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 sm:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">Marketplace</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
        Everything you need, all in one place.
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
        A demo marketplace shell. The dropdown in the navbar links to each section below — swap
        these placeholders for a real catalog when you are ready.
      </p>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {marketplaceItems.map((item) => {
          const Icon = item.icon;
          const anchor = item.href.split("#")[1];
          return (
            <li key={item.href} id={anchor} className="scroll-mt-24">
              <div className="flex h-full items-start gap-3 rounded-2xl border border-border bg-foreground/[0.02] p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-base font-semibold">{item.label}</h2>
                  <p className="mt-1 text-sm leading-6 text-muted">{item.description}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-10">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
