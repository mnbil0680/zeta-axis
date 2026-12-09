import Link from "next/link";
import { BadgeCheck, Gem, ShieldCheck, Sparkles, Truck } from "lucide-react";

const trust = [
  { label: "Official products by ZetaAxis", icon: BadgeCheck },
  { label: "Premium quality materials", icon: Gem },
  { label: "Fast delivery across Egypt", icon: Truck },
  { label: "Original designs & limited editions", icon: ShieldCheck },
];

export function StoreHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(115deg,#12102c_0%,#1b1548_48%,#341a6d_100%)] text-white">
      <span
        aria-hidden
        className="absolute -right-24 -top-24 size-80 rounded-full bg-brand/35 blur-3xl"
      />
      <span
        aria-hidden
        className="absolute -bottom-28 left-1/3 size-80 rounded-full bg-brand-blue/20 blur-3xl"
      />
      <span
        aria-hidden
        className="absolute inset-y-0 right-[8%] hidden w-40 -rotate-12 bg-white/[0.03] lg:block"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur">
          <BadgeCheck className="size-3.5 text-brand-200" aria-hidden />
          Official store
        </p>
        <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-[44px] lg:leading-[1.08]">
          ZetaAxis Official Store
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
          Exclusive ZetaAxis designs and premium, ready-to-order products with guaranteed quality
          and fast delivery in Egypt.
        </p>

        <ul className="mt-7 grid max-w-3xl grid-cols-1 gap-2.5 sm:grid-cols-2">
          {trust.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.label}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-[13px] font-medium text-white/85 backdrop-blur"
              >
                <Icon className="size-4 shrink-0 text-brand-200" aria-hidden />
                {item.label}
              </li>
            );
          })}
        </ul>

        <div className="mt-7 flex flex-wrap gap-2.5">
          <Link
            href="/services/custom-order"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-white/90"
          >
            <Sparkles className="size-4 text-brand" aria-hidden />
            Request a custom order
          </Link>
          <Link
            href="/track"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Track an order
          </Link>
        </div>
      </div>
    </section>
  );
}
