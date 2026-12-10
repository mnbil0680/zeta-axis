import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
    <div className="grid gap-6 lg:grid-cols-[288px_1fr]" aria-hidden>
      <div className="h-96 animate-pulse rounded-panel bg-white" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-card bg-white" />
        ))}
      </div>
    </div>
  );
}

function StorePromo() {
  return (
    <Link
      href="/store?design=originals"
      className="relative isolate mb-5 flex min-h-[140px] items-center overflow-hidden rounded-panel bg-[linear-gradient(110deg,#0E122A_0%,#241E58_62%,#3A1D8F_100%)] p-5 text-white shadow-card sm:p-6"
    >
      <span
        aria-hidden
        className="absolute -right-10 -top-16 size-56 rounded-full bg-brand/30 blur-3xl"
      />
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg font-extrabold tracking-tight ring-1 ring-white/20">
        ZA
      </span>
      <div className="relative ml-4">
        <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white/60">
          Exclusive collection
        </p>
        <h2 className="mt-1 text-[24px] font-extrabold leading-tight sm:text-[28px]">
          ZetaAxis Originals
        </h2>
        <p className="mt-1 text-[14px] font-semibold text-white/80">
          Designs made in Cairo, built to last.
        </p>
      </div>
      <span className="relative ml-auto hidden items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink-950 sm:inline-flex">
        Shop the Collection
        <ArrowRight className="size-3.5" aria-hidden />
      </span>
    </Link>
  );
}

async function StoreBody({ searchParams }: { searchParams: PageProps<"/store">["searchParams"] }) {
  const [catalog, params] = await Promise.all([getCatalog(), searchParams]);
  const filters = parseFilters(params);
  const { items, total, page, pageCount, facets } = applyFilters(catalog.products, filters);

  return (
    <>
      <CategoryTabs categories={catalog.categories} filters={filters} facets={facets} />

      <div className="mt-5 grid gap-6 lg:grid-cols-[288px_1fr]">
        <aside aria-label="Product filters">
          <FilterPanel filters={filters} facets={facets} categories={catalog.categories} />
        </aside>

        <section aria-label="Products" className="min-w-0">
          <StorePromo />

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[24px] font-extrabold tracking-[-0.02em]">All Products</h2>
            <div className="flex items-center gap-3">
              <p className="text-sm text-muted">
                <span className="font-semibold text-foreground">{total}</span>{" "}
                {total === 1 ? "product" : "products"}
                {pageCount > 1 ? ` · page ${page} of ${pageCount}` : ""}
              </p>
              <SortSelect filters={filters} />
            </div>
          </div>

          <ProductGrid products={items} columns={5} priorityCount={5} showRating />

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
      <div className="mx-auto w-full max-w-[1536px] px-4 py-5 sm:px-6 lg:px-8">
        <Suspense fallback={<StoreSkeleton />}>
          <StoreBody searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
