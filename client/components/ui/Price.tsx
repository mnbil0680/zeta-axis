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
    size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-[17px]";
  const [currency, ...rest] = formatPrice(amount).split(" ");

  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-1.5", className)}>
      <span className={cn("inline-flex items-baseline gap-1 font-extrabold tracking-tight text-brand", sizeClass)}>
        <span className="text-[0.72em] font-bold">{currency}</span>
        <span>{rest.join(" ")}</span>
      </span>
      {compareAt && compareAt > amount ? (
        <span className="text-xs font-medium text-muted line-through">
          {formatPrice(compareAt)}
        </span>
      ) : null}
    </span>
  );
}
