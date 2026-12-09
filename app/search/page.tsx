import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { searchProducts } from "@/lib/data/catalog";
import { pluralise } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Search",
  description: "Search products across the ZetaAxis official store.",
};

const popularSearches = ["hoodie", "tee", "cap", "mug", "tote", "limited"];

function SearchSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="h-80 animate-pulse rounded-3xl bg-white" />
      ))}
    </div>
  );
}

async function SearchResults({
  searchParams,
}: Pick<PageProps<"/search">, "searchParams">) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";

  if (!query) {
    return (
      <div className="rounded-3xl border border-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Search ZetaAxis.</h1>
        <p className="mt-2 max-w-lg text-sm text-muted">
          Type a product, design or category in the search bar above. Try one of these:
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {popularSearches.map((term) => (
            <Link
              key={term}
              href={`/search?q=${encodeURIComponent(term)}`}
              className="rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-medium capitalize text-foreground transition-colors hover:border-brand/30 hover:bg-brand-soft/60 hover:text-brand"
            >
              {term}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const products = await searchProducts(query);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Results for “{query}”
          </h1>
          <p className="mt-1 text-sm text-muted">
            {products.length ? pluralise(products.length, "product") : "No products"} found
          </p>
        </div>
        <Link href="/store" className="text-sm font-semibold text-brand hover:text-brand-700">
          Browse all products →
        </Link>
      </div>

      <div className="mt-6">
        <ProductGrid
          products={products}
          columns={4}
          showRating
          emptyTitle={`No products found for “${query}”`}
          emptyDescription="Try a shorter search, or browse the store by category."
        />
      </div>
    </div>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main id="main" className="flex-1 bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Breadcrumbs items={[{ label: "Search" }]} />
        <div className="mt-5 mb-6 flex items-center gap-2 text-sm text-muted">
          <Search className="size-4 text-brand" aria-hidden />
          Search results across the official store
        </div>
        <Suspense fallback={<SearchSkeleton />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
