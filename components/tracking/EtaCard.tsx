import { CalendarClock, MapPin } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { OrderStatus } from "@/lib/domain/status";

export function EtaCard({ etaDate, status }: { etaDate: string; status: OrderStatus }) {
  const eta = new Date(etaDate);
  const now = new Date();
  const days = Math.ceil((eta.getTime() - now.getTime()) / 86_400_000);
  const delivered = status === "delivered" || status === "completed";

  return (
    <section
      aria-labelledby="eta-heading"
      className="rounded-3xl border border-border bg-white p-5 shadow-card"
    >
      <h2 id="eta-heading" className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-muted">
        <CalendarClock className="size-4 text-brand" aria-hidden />
        Estimated delivery
      </h2>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-foreground">
        {formatDate(etaDate)}
      </p>
      <p className="mt-1 text-sm font-semibold text-brand">
        {delivered
          ? "Delivered"
          : days <= 0
            ? "Arriving today"
            : `${days} ${days === 1 ? "day" : "days"} left`}
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-[13px] text-muted">
        <MapPin className="size-3.5 text-brand" aria-hidden />
        {delivered ? "Delivered to your address" : "Arriving at your home"}
      </p>
    </section>
  );
}
