import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import type { Product } from "@/lib/data/types";
import { ProductGrid } from "@/components/catalog/ProductGrid";

export function TrendingSection({ products }: { products: Product[] }) {
  if (!products.length) return null;

  return (
    <section aria-labelledby="trending-heading" className="bg-canvas">
      <div className="mx-auto w-full max-w-[1536px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start">
          <div className="lg:pt-1">
            <div className="flex items-center gap-2.5">
              <Flame className="size-7 text-[#F4511E]" aria-hidden />
              <h2
                id="trending-heading"
                className="text-[26px] font-extrabold tracking-[-0.02em]"
              >
                Trending Now
              </h2>
            </div>
            <p className="mt-2 max-w-[30ch] text-[13px] leading-5 text-muted">
              The pieces the community is loving right now — ready to ship or customise in the
              studio.
            </p>
            <Link
              href="/store"
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-950 transition-colors hover:text-brand"
            >
              View All
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <ProductGrid products={products.slice(0, 6)} columns={6} compact priorityCount={2} />
        </div>
      </div>
    </section>
  );
}
