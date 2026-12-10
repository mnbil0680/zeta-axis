import type { Product } from "@/lib/data/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCard } from "./ProductCard";

export function ProductGrid({
  products,
  showShop = false,
  showRating = false,
  compact = false,
  columns = 4,
  priorityCount = 0,
  emptyTitle = "No products match your filters",
  emptyDescription = "Try removing a filter or widening the price range.",
}: {
  products: Product[];
  showShop?: boolean;
  showRating?: boolean;
  compact?: boolean;
  columns?: 3 | 4 | 5 | 6;
  priorityCount?: number;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (!products.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionHref="/store"
        actionLabel="Browse all products"
      />
    );
  }

  const columnClass =
    columns === 3
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : columns === 5
        ? "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
        : columns === 6
          ? "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
          : "sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4";

  return (
    <div className={`grid grid-cols-2 gap-3 ${columnClass}`}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          showShop={showShop}
          showRating={showRating}
          compact={compact}
          priority={index < priorityCount}
        />
      ))}
    </div>
  );
}
