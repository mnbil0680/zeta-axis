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
      className={buttonStyles("secondary", sizePack, cn("w-full", className))}
    >
      <ShoppingBag className="size-4" aria-hidden />
      {label}
    </button>
  );
}
