import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "onDark" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[linear-gradient(110deg,#651BE0_0%,#801FEF_48%,#5018BD_100%)] text-white shadow-[0_14px_30px_-16px_rgba(113,24,232,0.8)] hover:brightness-110",
  secondary:
    "border border-border bg-background text-foreground shadow-sm hover:border-brand/30 hover:bg-brand-soft/70 hover:text-brand",
  ghost: "text-brand hover:bg-brand-soft",
  onDark: "bg-white text-foreground hover:bg-white/90",
  danger: "bg-danger text-white hover:brightness-110",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-[52px] px-6 text-[15px]",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(base, variants[variant], sizes[size], className);
}
