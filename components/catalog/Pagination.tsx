import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { filtersToQuery, type ProductFilters } from "@/lib/domain/filters";
import { cn } from "@/lib/utils";

export function Pagination({
  filters,
  page,
  pageCount,
}: {
  filters: ProductFilters;
  page: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;

  const href = (target: number) =>
    `/store${filtersToQuery({ ...filters, page: target })}`;

  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter((value) => {
    if (pageCount <= 7) return true;
    return value === 1 || value === pageCount || Math.abs(value - page) <= 1;
  });

  const itemClass = (active: boolean, disabled = false) =>
    cn(
      "grid h-9 min-w-9 place-items-center rounded-full border px-3 text-sm font-semibold transition-colors",
      disabled
        ? "pointer-events-none border-border text-muted/50"
        : active
          ? "border-brand bg-brand text-white"
          : "border-border bg-background text-foreground hover:border-brand/30 hover:bg-brand-soft/60 hover:text-brand",
    );

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1.5">
      <Link
        href={href(page - 1)}
        aria-label="Previous page"
        aria-disabled={page <= 1}
        className={itemClass(false, page <= 1)}
      >
        <ChevronLeft className="size-4" aria-hidden />
      </Link>

      {pages.map((value, index) => {
        const previous = pages[index - 1];
        const gap = previous !== undefined && value - previous > 1;
        return (
          <span key={value} className="flex items-center gap-1.5">
            {gap ? <span className="px-1 text-sm text-muted">…</span> : null}
            <Link
              href={href(value)}
              aria-current={value === page ? "page" : undefined}
              aria-label={`Page ${value}`}
              className={itemClass(value === page)}
            >
              {value}
            </Link>
          </span>
        );
      })}

      <Link
        href={href(page + 1)}
        aria-label="Next page"
        aria-disabled={page >= pageCount}
        className={itemClass(false, page >= pageCount)}
      >
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </nav>
  );
}
