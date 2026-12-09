"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ArrowUpDown } from "lucide-react";
import {
  filtersToQuery,
  SORT_OPTIONS,
  type ProductFilters,
} from "@/lib/domain/filters";

export function SortSelect({ filters }: { filters: ProductFilters }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted">
      <ArrowUpDown className="size-4 text-brand" aria-hidden />
      <span className="sr-only sm:not-sr-only">Sort by:</span>
      <select
        value={filters.sort}
        disabled={isPending}
        onChange={(event) => {
          const next = event.target.value as ProductFilters["sort"];
          const query = filtersToQuery({ ...filters, sort: next, page: 1 });
          startTransition(() => {
            router.push(`/store${query}`);
          });
        }}
        className="h-9 rounded-full border border-border bg-background px-3 pr-8 text-sm font-semibold text-foreground outline-none transition focus:border-brand/40 focus:ring-2 focus:ring-brand/15"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
