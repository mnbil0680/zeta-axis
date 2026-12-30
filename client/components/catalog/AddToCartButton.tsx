"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/Toast";
import { buttonStyles } from "@/components/ui/button-styles";
import { cn } from "@/lib/utils";

export type AddToCartProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
  sizes: string[];
  colors: Array<{ name: string }>;
  stockStatus: "in_stock" | "low" | "out";
};

export function AddToCartButton({
  product,
  size,
  color,
  qty = 1,
  className,
  label = "Add to Cart",
  sizePack = "sm",
}: {
  product: AddToCartProduct;
  size?: string;
  color?: string;
  qty?: number;
  className?: string;
  label?: string;
  sizePack?: "sm" | "md" | "lg";
}) {
  const { add } = useCart();
  const { toast } = useToast();
  const out = product.stockStatus === "out";
  const resolvedSize = size ?? product.sizes[0] ?? "";
  const resolvedColor = color ?? product.colors[0]?.name ?? "";

  if (out) {
    return (
      <span
        className={buttonStyles(
          "secondary",
          sizePack,
          cn("w-full cursor-not-allowed text-muted", className),
        )}
        aria-disabled="true"
      >
        Out of stock
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        add({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.image,
          size: resolvedSize,
          color: resolvedColor,
          qty,
        });
        toast({
          title: "Added to cart",
          description: [product.name, resolvedSize, resolvedColor].filter(Boolean).join(" · "),
        });
      }}
      className={cn(
        "inline-flex h-7 w-full items-center justify-center gap-1.5 rounded-full border-[1.5px] border-brand-600 bg-white text-[12px] font-semibold text-brand-600 transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      <ShoppingBag className="size-3.5" aria-hidden />
      {label}
    </button>
  );
}
