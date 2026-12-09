import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { designTypeLabels, colorSwatches } from "@/lib/data/catalog-data";
import type { Category, DesignType } from "@/lib/data/types";
import type { FilterFacets, ProductFilters } from "@/lib/domain/filters";
import { buttonStyles } from "@/components/ui/button-styles";
import { inputClass } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const DESIGN_TYPES = Object.keys(designTypeLabels) as DesignType[];

function CheckRow({
  name,
  value,
  label,
  count,
  defaultChecked,
}: {
  name: string;
  value: string;
  label: string;
  count?: number;
  defaultChecked?: boolean;
}) {
  const id = `${name}-${value}`.replace(/\s+/g, "-").toLowerCase();
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-sm text-foreground transition-colors hover:bg-brand-soft/50"
    >
      <span className="flex items-center gap-2.5">
        <input
          id={id}
          type="checkbox"
          name={name}
          value={value}
          defaultChecked={defaultChecked}
          className="size-4 rounded border-border text-brand accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        />
        {label}
      </span>
      {typeof count === "number" ? (
        <span className="text-xs tabular-nums text-muted">({count})</span>
      ) : null}
    </label>
  );
}

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-border pt-4 first:border-t-0 first:pt-0">
      <legend className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-foreground">
        {legend}
      </legend>
      <div className="flex flex-col gap-0.5">{children}</div>
    </fieldset>
  );
}

export function FilterPanel({
  filters,
  facets,
  categories,
}: {
  filters: ProductFilters;
  facets: FilterFacets;
  categories: Category[];
}) {
  return (
    <details
      open
      className="group rounded-3xl border border-border bg-background p-4 shadow-card lg:sticky lg:top-24"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-1 pb-3 text-sm font-bold text-foreground lg:pointer-events-none lg:pb-4 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-brand" aria-hidden />
          Filters
        </span>
        <span className="text-xs font-medium text-muted group-open:hidden">Show</span>
        <span className="hidden text-xs font-medium text-muted group-open:inline lg:hidden">
          Hide
        </span>
      </summary>

      <form method="get" action="/store" className="flex flex-col gap-5">
        {filters.sort !== "featured" ? (
          <input type="hidden" name="sort" value={filters.sort} />
        ) : null}

        <Group legend="Category">
          <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-sm transition-colors hover:bg-brand-soft/50">
            <span className="flex items-center gap-2.5">
              <input
                type="radio"
                name="category"
                value=""
                defaultChecked={!filters.category}
                className="size-4 accent-brand"
              />
              All products
            </span>
            <span className="text-xs tabular-nums text-muted">
              ({Object.values(facets.categories).reduce((sum, count) => sum + count, 0)})
            </span>
          </label>
          {categories.map((category) => {
            const count = facets.categories[category.id] ?? 0;
            if (!count) return null;
            return (
              <label
                key={category.id}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-sm transition-colors hover:bg-brand-soft/50"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="category"
                    value={category.id}
                    defaultChecked={filters.category === category.id}
                    className="size-4 accent-brand"
                  />
                  {category.name}
                </span>
                <span className="text-xs tabular-nums text-muted">({count})</span>
              </label>
            );
          })}
        </Group>

        <Group legend="Price (EGP)">
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="filter-min">
              Minimum price
            </label>
            <input
              id="filter-min"
              name="min"
              type="number"
              inputMode="numeric"
              min={0}
              max={2000}
              step={10}
              placeholder="Min"
              defaultValue={filters.min ?? ""}
              className={cn(inputClass, "h-10")}
            />
            <span className="text-muted" aria-hidden>
              –
            </span>
            <label className="sr-only" htmlFor="filter-max">
              Maximum price
            </label>
            <input
              id="filter-max"
              name="max"
              type="number"
              inputMode="numeric"
              min={0}
              max={2000}
              step={10}
              placeholder="Max"
              defaultValue={filters.max ?? ""}
              className={cn(inputClass, "h-10")}
            />
          </div>
          <p className="mt-2 px-1.5 text-xs text-muted">
            Products range from EGP {facets.priceMin} to EGP {facets.priceMax}.
          </p>
        </Group>

        <Group legend="Size">
          <div className="flex flex-wrap gap-1.5 px-1">
            {SIZES.map((size) => (
              <label
                key={size}
                className="cursor-pointer rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40"
              >
                <input
                  type="checkbox"
                  name="size"
                  value={size}
                  defaultChecked={filters.sizes.includes(size)}
                  className="sr-only"
                />
                {size}
              </label>
            ))}
          </div>
        </Group>

        <Group legend="Colour">
          <div className="flex flex-col gap-0.5">
            {colorSwatches.map((swatch) => {
              const count = facets.colors[swatch.name] ?? 0;
              if (!count) return null;
              return (
                <label
                  key={swatch.name}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-sm transition-colors hover:bg-brand-soft/50"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      name="color"
                      value={swatch.name}
                      defaultChecked={filters.colors.includes(swatch.name)}
                      className="size-4 rounded border-border accent-brand"
                    />
                    <span
                      className="size-4 rounded-full border border-border"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden
                    />
                    {swatch.name}
                  </span>
                  <span className="text-xs tabular-nums text-muted">({count})</span>
                </label>
              );
            })}
          </div>
        </Group>

        <Group legend="Design type">
          {DESIGN_TYPES.map((type) => (
            <CheckRow
              key={type}
              name="design"
              value={type}
              label={designTypeLabels[type]}
              defaultChecked={filters.designTypes.includes(type)}
            />
          ))}
        </Group>

        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <button type="submit" className={buttonStyles("primary", "md", "w-full")}>
            Apply filters
          </button>
          <Link
            href="/store"
            className={buttonStyles("ghost", "sm", "w-full justify-center")}
          >
            Clear all
          </Link>
        </div>

      </form>
    </details>
  );
}
