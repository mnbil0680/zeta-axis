import Link from "next/link";
import { ArrowRight, Boxes, Clock, Factory, Palette, Printer, Scissors, type LucideIcon } from "lucide-react";
import type { Service } from "@/lib/data/types";
import { formatPrice } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  printing: Printer,
  embroidery: Scissors,
  "custom-order": Factory,
  "design-help": Palette,
  bulk: Boxes,
};

export function ServiceCard({ service }: { service: Service }) {
  const Icon = icons[service.id] ?? Factory;

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-border bg-white p-5 shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-float sm:p-6">
      <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Icon className="size-6" aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-bold tracking-tight text-foreground">
        <Link href={`/services/${service.slug}`} className="hover:text-brand">
          {service.name}
        </Link>
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-muted">{service.summary}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] font-medium">
        {typeof service.startingPrice === "number" ? (
          <span className="rounded-full bg-surface px-2.5 py-1 text-foreground">
            From {formatPrice(service.startingPrice)}
          </span>
        ) : null}
        {service.leadTimeDays ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-muted">
            <Clock className="size-3" aria-hidden />
            {service.leadTimeDays} days
          </span>
        ) : null}
      </div>

      <Link
        href={`/services/${service.slug}`}
        className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand transition-colors hover:text-brand-700"
      >
        Explore service
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </article>
  );
}
