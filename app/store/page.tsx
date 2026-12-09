import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { StoreHero } from "@/components/catalog/StoreHero";
import { CategoryTabs } from "@/components/catalog/CategoryTabs";
import { FilterPanel } from "@/components/catalog/FilterPanel";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Pagination } from "@/components/catalog/Pagination";
import { SortSelect } from "@/components/catalog/SortSelect";
import { getCatalog } from "@/lib/data/catalog";
import { applyFilters, parseFilters } from "@/lib/domain/filters";

export const metadata: Metadata = {
  title: "Our Store",
  description:
    "Shop official ZetaAxis products: apparel, accessories, drinkware, bags, tech, home and limited editions. Fast delivery across Egypt.",
};

function StoreSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]" aria-hidden>
      <div className="h-96 animate-pulse rounded-3xl bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-80 animate-pulse rounded-3xl bg-white" />
        ))}
      </div>
    </div>
  );
}

async function StoreBody({ searchParams }: { searchParams: PageProps<"/store">["searchParams"] }) {
  const [catalog, params] = await Promise.all([getCatalog(), searchParams]);
  const filters = parseFilters(params);
  const { items, total, page, pageCount, facets } = applyFilters(catalog.products, filters);

  return (
    <>
      <CategoryTabs categories={catalog.categories} filters={filters} facets={facets} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside aria-label="Product filters">
          <FilterPanel filters={filters} facets={facets} categories={catalog.categories} />
        </aside>

        <section aria-label="Products" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              <span className="font-semibold text-foreground">{total}</span>{" "}
              {total === 1 ? "product" : "products"}
              {pageCount > 1 ? ` · page ${page} of ${pageCount}` : ""}
            </p>
            <SortSelect filters={filters} />
          </div>

          <ProductGrid products={items} columns={3} priorityCount={3} showRating />

          <Pagination filters={filters} page={page} pageCount={pageCount} />
        </section>
      </div>
    </>
  );
}

export default function StorePage({ searchParams }: PageProps<"/store">) {
  return (
    <main id="main" className="flex-1 bg-canvas">
      <StoreHero />
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Breadcrumbs items={[{ label: "Our Store" }]} />
        <div className="mt-5">
          <Suspense fallback={<StoreSkeleton />}>
            <StoreBody searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
