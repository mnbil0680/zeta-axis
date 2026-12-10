import Link from "next/link";
import { MapPin, Package, Phone } from "lucide-react";
import type { TrackedOrder } from "@/lib/data/orders";
import { formatDate, formatPrice, maskPhone } from "@/lib/utils";

export function OrderSummaryCard({ order }: { order: TrackedOrder }) {
  return (
    <section
      aria-labelledby="order-summary-heading"
      className="rounded-panel border border-card-line bg-white p-5 shadow-card"
    >
      <h2
        id="order-summary-heading"
        className="text-[16px] font-extrabold tracking-tight text-ink-950"
      >
        Order Summary
      </h2>

      <p className="mt-2.5 font-mono text-[16px] font-bold tracking-tight text-foreground">
        Order #{order.orderId}
      </p>
      <p className="mt-0.5 text-[12px] text-muted">Placed {formatDate(order.createdAt)}</p>

      <ul className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
        {order.lines.map((line) => (
          <li key={`${line.productId}-${line.size}-${line.color}`} className="flex gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
              <Package className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <Link
                href={`/products/${line.slug}`}
                className="line-clamp-1 block text-[13px] font-semibold text-foreground hover:text-brand"
              >
                {line.name}
              </Link>
              <span className="mt-0.5 block text-[12px] text-muted">
                Qty {line.qty}
                {[line.size, line.color].filter(Boolean).length
                  ? ` · ${[line.size, line.color].filter(Boolean).join(", ")}`
                  : ""}
              </span>
            </span>
            <span className="text-[12px] font-semibold text-foreground">
              {formatPrice(line.lineTotal)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-4 flex flex-col gap-1.5 border-t border-line pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="text-foreground">{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Shipping</dt>
          <dd className="text-foreground">
            {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
          </dd>
        </div>
        <div className="mt-1 flex justify-between border-t border-line pt-2">
          <dt className="font-bold text-foreground">Total</dt>
          <dd className="font-extrabold text-brand">{formatPrice(order.total)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-[12px] text-muted">
        <p className="flex items-center gap-2">
          <Phone className="size-3.5 text-brand" aria-hidden />
          {order.customer.name} · {maskPhone(order.customer.phone)}
        </p>
        <p className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden />
          {order.address.line}, {order.address.city}, {order.address.governorate}
        </p>
      </div>
    </section>
  );
}
