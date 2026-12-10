import Link from "next/link";
import {
  Coffee,
  Home,
  LayoutGrid,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/lib/data/types";
import { filtersToQuery, type FilterFacets, type ProductFilters } from "@/lib/domain/filters";
import { cn } from "@/lib/utils";

const categoryIcons: Record<string, LucideIcon> = {
  apparel: Shirt,
  accessories: Tag,
  drinkware: Coffee,
  bags: ShoppingBag,
  tech: Smartphone,
  home: Home,
  office: Sparkles,
  limited: Sparkles,
};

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

  return (
    <nav aria-label="Product categories" className="border-b border-card-line bg-white">
      <ul className="flex snap-x snap-mandatory items-stretch gap-1.5 overflow-x-auto py-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <li className="snap-start">
          <Link
            href={`/store${filtersToQuery({ ...filters, category: undefined, page: 1 })}`}
            aria-current={!filters.category ? "page" : undefined}
            className={cn(
              "flex h-[58px] items-center gap-2 whitespace-nowrap rounded-2xl px-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
              !filters.category
                ? "bg-brand text-white shadow-sm"
                : "text-ink-950 hover:bg-brand-50 hover:text-brand",
            )}
          >
            <LayoutGrid className="size-5" aria-hidden />
            <span className="text-[13px] font-bold">All Products</span>
            <span
              className={cn(
                "text-[11px] tabular-nums",
                !filters.category ? "text-white/75" : "text-muted",
              )}
            >
              ({total})
            </span>
          </Link>
        </li>

        {categories.map((category) => {
          const active = filters.category === category.id;
          const Icon = categoryIcons[category.id] ?? Sparkles;
          return (
            <li key={category.id} className="snap-start">
              <Link
                href={`/store${filtersToQuery({ ...filters, category: category.id, page: 1 })}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-[58px] min-w-[108px] flex-col items-center justify-center gap-1 rounded-2xl px-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                  active
                    ? "bg-brand text-white shadow-sm"
                    : "text-ink-950 hover:bg-brand-50 hover:text-brand",
                )}
              >
                <Icon className="size-5" aria-hidden />
                <span className="whitespace-nowrap text-[12px] font-semibold">
                  {category.name}
                </span>
                <span
                  className={cn(
                    "text-[10px] tabular-nums",
                    active ? "text-white/75" : "text-muted",
                  )}
                >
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
