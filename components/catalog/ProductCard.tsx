import Link from "next/link";
import { BadgeCheck } from "lucide-react";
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
  priority = false,
  className,
}: {
  product: Product;
  showShop?: boolean;
  showRating?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const out = product.stockStatus === "out";
  const href = `/products/${product.slug}`;

  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-3xl border border-border bg-background p-2.5 shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-float",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
        <Link href={href} className="block h-full w-full focus-visible:outline-none">
          <ProductImage
            src={product.images[0]}
            alt={`${product.name}${product.subtitle ? `, ${product.subtitle}` : ""}`}
            name={product.name}
            categoryId={product.categoryId}
            sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"
            priority={priority}
            className="transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5">
          {product.designType === "limited" ? (
            <Badge tone="warning">Limited</Badge>
          ) : null}
          {showShop ? (
            <Badge tone="brand" className="bg-background/90 backdrop-blur">
              <BadgeCheck className="size-3" aria-hidden />
              {product.shopName}
            </Badge>
          ) : null}
        </div>

        {out ? (
          <span className="absolute right-2 top-2 rounded-full bg-ink-950/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            Out of stock
          </span>
        ) : product.stockStatus === "low" ? (
          <span className="absolute right-2 top-2 rounded-full bg-warning-bg px-2.5 py-1 text-[11px] font-semibold text-warning">
            Low stock
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <h3 className="text-[15px] font-semibold leading-tight text-foreground">
          <Link
            href={href}
            className="line-clamp-1 transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-[13px] text-muted">{product.subtitle}</p>

        {showRating && product.rating ? (
          <Rating value={product.rating} count={product.ratingCount} className="mt-1.5" />
        ) : null}

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <Price amount={product.price} compareAt={product.compareAtPrice} />
        </div>

        <div className="mt-3">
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
