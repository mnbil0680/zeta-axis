import { BadgeCheck, Gem, ShieldCheck, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

const trust = [
  { title: "Official products", sub: "by ZetaAxis", icon: BadgeCheck },
  { title: "Premium quality", sub: "materials", icon: Gem },
  { title: "Fast delivery", sub: "across Egypt", icon: Truck },
  { title: "Original designs", sub: "& limited editions", icon: ShieldCheck },
];

export function StoreHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(110deg,#0E122A_0%,#161636_55%,#3A1D8F_100%)] text-white">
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
      <span
        aria-hidden
        className="pointer-events-none absolute -right-4 top-1/2 hidden -translate-y-1/2 text-[280px] font-black leading-none text-transparent [-webkit-text-stroke:2px_rgba(255,255,255,0.18)] xl:block"
      >
        Z
      </span>

      <div className="relative mx-auto flex min-h-[284px] w-full max-w-[1536px] flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "Our Store" }]} tone="onDark" />

        <h1 className="mt-4 flex max-w-3xl items-center gap-2.5 text-[32px] font-extrabold leading-[1.08] tracking-[-0.025em] sm:text-[40px]">
          ZetaAxis Official Store
          <BadgeCheck className="size-7 shrink-0 text-[#7FD6FF]" aria-label="Verified" />
        </h1>
        <p className="mt-3 max-w-[560px] text-[17px] leading-7 text-white/85">
          Exclusive ZetaAxis designs and premium, ready-to-order products with guaranteed quality
          and fast delivery in Egypt.
        </p>

        <ul className="mt-6 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4 sm:divide-x sm:divide-white/15">
          {trust.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className="flex items-center gap-2.5 sm:pl-4 sm:first:pl-0">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/20">
                  <Icon className="size-4 text-white/90" aria-hidden />
                </span>
                <span className="text-[12px] font-semibold leading-4 text-white/90">
                  {item.title}
                  <span className="block font-normal text-white/65">{item.sub}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
