import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "onDark" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition-[background-color,border-color,color,box-shadow,transform,filter,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[linear-gradient(90deg,#5622EA_0%,#7A3CF4_100%)] text-white shadow-[0_12px_28px_-16px_rgba(86,34,234,0.7)] hover:brightness-105",
  secondary:
    "border-[1.5px] border-ink-950 bg-white text-ink-950 hover:bg-surface hover:border-brand",
  ghost: "text-brand hover:bg-brand-50",
  onDark: "bg-white text-ink-950 hover:bg-white/90",
  danger: "bg-danger text-white hover:brightness-105",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-[46px] px-[22px] text-[15px]",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(base, variants[variant], sizes[size], className);
}
