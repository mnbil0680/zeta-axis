import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function Price({
  amount,
  compareAt,
  size = "md",
  className,
}: {
  amount: number;
  compareAt?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-lg";

  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-1.5", className)}>
      <span className={cn("font-extrabold tracking-tight text-brand", sizeClass)}>
        {formatPrice(amount)}
      </span>
      {compareAt && compareAt > amount ? (
        <span className="text-xs font-medium text-muted line-through">
          {formatPrice(compareAt)}
        </span>
      ) : null}
    </span>
  );
}
