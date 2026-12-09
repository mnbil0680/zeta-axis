import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/data/types";
import { ProductGrid } from "@/components/catalog/ProductGrid";

export function TrendingSection({ products }: { products: Product[] }) {
  if (!products.length) return null;

  return (
    <section aria-labelledby="trending-heading" className="bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              Most loved
            </p>
            <h2 id="trending-heading" className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
              Trending now
            </h2>
          </div>
          <Link
            href="/store"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-700"
          >
            View all products
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-7">
          <ProductGrid products={products} columns={4} priorityCount={2} showRating />
        </div>
      </div>
    </section>
  );
}
