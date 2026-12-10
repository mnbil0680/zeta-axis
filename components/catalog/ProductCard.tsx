import Link from "next/link";
import { BadgeCheck, Heart } from "lucide-react";
import type { Product } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";
import { AddToCartButton } from "./AddToCartButton";
import { ProductImage } from "./ProductImage";

export function ProductCard({
  product,
  showShop = false,
  showRating = false,
  compact = false,
  priority = false,
  className,
}: {
  product: Product;
  showShop?: boolean;
  showRating?: boolean;
  compact?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const out = product.stockStatus === "out";
  const href = `/products/${product.slug}`;

  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-card border border-card-line bg-surface transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-float",
        compact ? "p-2.5" : "p-3",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-white">
        <Link href={href} className="block h-full w-full focus-visible:outline-none">
          <ProductImage
            src={product.images[0]}
            alt={`${product.name}${product.subtitle ? `, ${product.subtitle}` : ""}`}
            name={product.name}
            categoryId={product.categoryId}
            sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"
            priority={priority}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5">
          {product.designType === "limited" ? (
            <Badge tone="warning">Limited</Badge>
          ) : null}
          {showShop ? (
            <Badge tone="brand" className="bg-white/90 backdrop-blur">
              <BadgeCheck className="size-3" aria-hidden />
              {product.shopName}
            </Badge>
          ) : null}
        </div>

        <Link
          href="/favorites"
          aria-label={`Add ${product.name} to wishlist`}
          className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white/80 text-ink-950 backdrop-blur transition-colors hover:bg-white hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <Heart className="size-[18px]" aria-hidden />
        </Link>

        {out ? (
          <span className="absolute bottom-2 left-2 rounded-full bg-ink-950/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            Out of stock
          </span>
        ) : product.stockStatus === "low" ? (
          <span className="absolute bottom-2 left-2 rounded-full bg-warning-bg px-2.5 py-1 text-[11px] font-semibold text-warning-strong">
            Low stock
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pb-0.5 pt-3">
        <h3
          className={cn(
            "font-bold leading-tight text-foreground",
            compact ? "line-clamp-2 min-h-[32px] text-[13px]" : "line-clamp-2 min-h-[34px] text-[14px]",
          )}
        >
          <Link
            href={href}
            className="transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            {product.name}
          </Link>
        </h3>
        {!compact ? (
          <p className="mt-1 line-clamp-1 text-[12px] text-muted">{product.subtitle}</p>
        ) : null}

        {!compact && showRating && product.rating ? (
          <Rating value={product.rating} count={product.ratingCount} className="mt-1.5" />
        ) : null}

        <div className={cn("flex items-center justify-between gap-2", compact ? "mt-1.5" : "mt-2")}>
          <Price amount={product.price} compareAt={product.compareAtPrice} />
        </div>

        <div className={compact ? "mt-2" : "mt-2.5"}>
          <AddToCartButton
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              image: product.images[0],
              sizes: product.sizes,
              colors: product.colors,
              stockStatus: product.stockStatus,
            }}
          />
        </div>
      </div>
    </article>
  );
}
