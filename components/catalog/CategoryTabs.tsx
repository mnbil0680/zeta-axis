import Link from "next/link";
import type { Category } from "@/lib/data/types";
import { filtersToQuery, type FilterFacets, type ProductFilters } from "@/lib/domain/filters";
import { cn } from "@/lib/utils";

export function CategoryTabs({
  categories,
  filters,
  facets,
}: {
  categories: Category[];
  filters: ProductFilters;
  facets: FilterFacets;
}) {
  const total = Object.values(facets.categories).reduce((sum, count) => sum + count, 0);

  const tabClass = (active: boolean) =>
    cn(
      "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors",
      active
        ? "border-brand bg-brand text-white shadow-sm"
        : "border-border bg-background text-foreground hover:border-brand/30 hover:bg-brand-soft/60 hover:text-brand",
    );

  return (
    <nav aria-label="Product categories" className="-mx-4 px-4 sm:mx-0 sm:px-0">
      <ul className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <li className="snap-start">
          <Link
            href={`/store${filtersToQuery({ ...filters, category: undefined, page: 1 })}`}
            aria-current={!filters.category ? "page" : undefined}
            className={tabClass(!filters.category)}
          >
            All Products
            <span
              className={cn(
                "text-xs tabular-nums",
                !filters.category ? "text-white/75" : "text-muted",
              )}
            >
              ({total})
            </span>
          </Link>
        </li>
        {categories.map((category) => {
          const active = filters.category === category.id;
          return (
            <li key={category.id} className="snap-start">
              <Link
                href={`/store${filtersToQuery({ ...filters, category: category.id, page: 1 })}`}
                aria-current={active ? "page" : undefined}
                className={tabClass(active)}
              >
                {category.name}
                <span className={cn("text-xs tabular-nums", active ? "text-white/75" : "text-muted")}>
                  ({facets.categories[category.id] ?? 0})
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
