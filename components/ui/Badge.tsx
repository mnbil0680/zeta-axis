import { cn } from "@/lib/utils";
import type { StatusTone } from "@/lib/domain/status";

const tones: Record<StatusTone, string> = {
  brand: "bg-brand-soft text-brand-700",
  success: "bg-success-bg text-success-strong",
  info: "bg-info-bg text-info",
  warning: "bg-warning-bg text-warning-strong",
  danger: "bg-danger-bg text-danger",
};

const dotTones: Record<StatusTone, string> = {
  brand: "bg-brand",
  success: "bg-success",
  info: "bg-info",
  warning: "bg-warning",
  danger: "bg-danger",
};

export function Badge({
  children,
  tone = "brand",
  className,
}: {
  children: React.ReactNode;
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusChip({
  label,
  tone = "brand",
  showDot = true,
  className,
}: {
  label: string;
  tone?: StatusTone;
  showDot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {showDot ? <span className={cn("size-1.5 rounded-full", dotTones[tone])} aria-hidden /> : null}
      {label}
    </span>
  );
}
