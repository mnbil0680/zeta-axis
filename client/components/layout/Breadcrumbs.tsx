import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({
  items,
  tone = "default",
}: {
  items: Array<{ label: string; href?: string }>;
  tone?: "default" | "onDark";
}) {
  const muted = tone === "onDark" ? "text-white/80" : "text-muted";
  const hover = tone === "onDark" ? "hover:text-white" : "hover:text-brand";
  const chevron = tone === "onDark" ? "text-white/40" : "text-border";
  const current = tone === "onDark" ? "text-white" : "text-foreground";

  return (
    <nav aria-label="Breadcrumb">
      <ol className={`flex flex-wrap items-center gap-1.5 text-[13px] ${muted}`}>
        <li>
          <Link href="/" className={`transition-colors ${hover}`}>
            Home
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              <ChevronRight className={`size-3.5 ${chevron}`} aria-hidden />
              {item.href && !last ? (
                <Link href={item.href} className={`transition-colors ${hover}`}>
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={`font-medium ${current}`}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
