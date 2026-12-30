import { PackageOpen } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "./button-styles";

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
  icon,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-surface/60 px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
        {icon ?? <PackageOpen className="size-6" aria-hidden />}
      </span>
      <h2 className="mt-4 text-lg font-bold tracking-tight text-foreground">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted">{description}</p>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className={buttonStyles("primary", "md", "mt-5")}>
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
