import { MapPin, Navigation } from "lucide-react";
import type { OrderStatus } from "@/lib/domain/status";

export function LiveMapCard({ city, status }: { city: string; status: OrderStatus }) {
  const delivered = status === "delivered" || status === "completed";

  return (
    <section
      aria-label="Delivery route preview"
      className="overflow-hidden rounded-panel border border-card-line bg-white shadow-card"
    >
      <div
        className="relative h-[104px] overflow-hidden bg-wash-blue"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(86,34,234,0.14) 1px, transparent 0)",
          backgroundSize: "14px 14px",
        }}
      >
        <svg
          viewBox="0 0 280 110"
          fill="none"
          aria-hidden
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
        >
          <path
            d="M24 88C72 84 78 46 128 48C176 50 190 22 256 24"
            stroke="#8B67F2"
            strokeWidth="2"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute left-4 top-[68px] grid size-7 place-items-center rounded-full bg-white text-brand shadow-sm ring-2 ring-brand/20">
          <MapPin className="size-3.5" aria-hidden />
        </span>
        <span className="absolute right-4 top-3 grid size-7 place-items-center rounded-full bg-brand text-white shadow-glow">
          <Navigation className="size-3.5" aria-hidden />
        </span>
      </div>

      <div className="p-4">
        <p className="flex items-center gap-1.5 text-[13px] font-bold text-ink-950">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          Live tracking
        </p>
        <p className="mt-1.5 text-[12px] text-muted">{city}, Egypt</p>
        <p className="mt-2 text-[12px] font-semibold text-brand">
          {delivered ? "Delivered" : "On the way"}
        </p>
      </div>
    </section>
  );
}
