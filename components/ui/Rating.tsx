import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({
  value,
  count,
  className,
}: {
  value: number;
  count?: number;
  className?: string;
}) {
  const rounded = Math.round(value);
  return (
    <span
      role="img"
      className={cn("inline-flex items-center gap-1 text-xs font-medium text-muted", className)}
      aria-label={`Rated ${value} out of 5${count ? ` from ${count} reviews` : ""}`}
    >
      <span className="flex items-center gap-0.5" aria-hidden>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              "size-3.5",
              index < rounded ? "fill-[#F4B400] text-[#F4B400]" : "fill-transparent text-border",
            )}
          />
        ))}
      </span>
      <span aria-hidden>
        {value.toFixed(1)}
        {count ? ` (${count})` : ""}
      </span>
    </span>
  );
}
