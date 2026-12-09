import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ServiceCard } from "@/components/services/ServiceCard";
import { buttonStyles } from "@/components/ui/button-styles";
import { getServices } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Printing, embroidery, design support, custom manufacturing and bulk orders — ZetaAxis services across Egypt.",
};

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <main id="main" className="flex-1 bg-canvas">
      <section className="relative isolate overflow-hidden bg-[linear-gradient(115deg,#12102c_0%,#1c1547_50%,#3a1c76_100%)] text-white">
        <span aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full bg-brand/30 blur-3xl" />
        <div className="relative mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur">
            <Sparkles className="size-3.5 text-brand-200" aria-hidden />
            Design to doorstep
          </p>
          <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-[44px] lg:leading-[1.08]">
            Services that turn ideas into products
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
            From screen printing and embroidery to full custom manufacturing, our team and partner
            ateliers handle the details — so you can focus on the idea.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link href="/services/custom-order" className={buttonStyles("onDark", "md")}>
              Start a custom order
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Talk to us
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Breadcrumbs items={[{ label: "Services" }]} />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>

        <div className="mt-10 grid gap-4 rounded-3xl border border-border bg-white p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Not sure which service you need?</h2>
            <p className="mt-1.5 max-w-xl text-sm text-muted">
              Send us the idea and we will recommend the right process, materials and timeline. No
              commitment until you approve the quote.
            </p>
          </div>
          <Link href="/services/custom-order" className={buttonStyles("primary", "lg", "w-fit")}>
            Request a quote
          </Link>
        </div>
      </div>
    </main>
  );
}
