"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/Toast";
import { buttonStyles } from "@/components/ui/button-styles";
import { cn } from "@/lib/utils";

export type PurchaseProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
  sizes: string[];
  colors: Array<{ name: string; hex: string }>;
  stockStatus: "in_stock" | "low" | "out";
};

export function ProductPurchasePanel({ product }: { product: PurchaseProduct }) {
  const { add } = useCart();
  const { toast } = useToast();
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : "");
  const [color, setColor] = useState(product.colors.length === 1 ? product.colors[0].name : "");
  const [qty, setQty] = useState(1);
  const [errors, setErrors] = useState<{ size?: string; color?: string }>({});
  const out = product.stockStatus === "out";

  function handleAdd() {
    const next: { size?: string; color?: string } = {};
    if (product.sizes.length && !product.sizes.includes(size)) {
      next.size = "Please choose a size";
    }
    if (product.colors.length && !product.colors.some((swatch) => swatch.name === color)) {
      next.color = "Please choose a colour";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.image,
      size,
      color,
      qty,
    });
    toast({
      title: "Added to cart",
      description: [product.name, size, color].filter(Boolean).join(" · "),
    });
  }

  return (
    <div className="mt-6 flex flex-col gap-5">
      {product.sizes.length ? (
        <fieldset>
          <legend className="mb-2 flex items-center justify-between gap-2 text-sm font-semibold text-foreground">
            Size
            <span className="text-xs font-normal text-muted">Select a size</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <label
                key={option}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40",
                  size === option
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-background text-foreground hover:border-brand/40",
                )}
              >
                <input
                  type="radio"
                  name="size"
                  value={option}
                  checked={size === option}
                  onChange={() => {
                    setSize(option);
                    setErrors((current) => ({ ...current, size: undefined }));
                  }}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
          {errors.size ? (
            <p className="mt-2 text-[13px] font-medium text-danger" role="alert">
              {errors.size}
            </p>
          ) : null}
        </fieldset>
      ) : null}

      {product.colors.length ? (
        <fieldset>
          <legend className="mb-2 flex items-center justify-between gap-2 text-sm font-semibold text-foreground">
            Colour
            <span className="text-xs font-normal text-muted">
              {color || "Select a colour"}
            </span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((swatch) => (
              <label
                key={swatch.name}
                title={swatch.name}
                className={cn(
                  "grid size-10 cursor-pointer place-items-center rounded-full border-2 transition",
                  color === swatch.name
                    ? "border-brand ring-2 ring-brand/20"
                    : "border-border hover:border-brand/40",
                )}
              >
                <input
                  type="radio"
                  name="color"
                  value={swatch.name}
                  checked={color === swatch.name}
                  onChange={() => {
                    setColor(swatch.name);
                    setErrors((current) => ({ ...current, color: undefined }));
                  }}
                  className="sr-only"
                />
                <span
                  className="size-7 rounded-full border border-black/10"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden
                />
                <span className="sr-only">{swatch.name}</span>
              </label>
            ))}
          </div>
          {errors.color ? (
            <p className="mt-2 text-[13px] font-medium text-danger" role="alert">
              {errors.color}
            </p>
          ) : null}
        </fieldset>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-full border border-border bg-background">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            disabled={qty <= 1}
            className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-brand-soft disabled:opacity-40"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQty((value) => Math.min(20, value + 1))}
            disabled={qty >= 20}
            className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-brand-soft disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={out}
          className={buttonStyles("primary", "lg", "min-w-[200px] flex-1")}
        >
          <ShoppingBag className="size-4" aria-hidden />
          {out ? "Out of stock" : "Add to Cart"}
        </button>
      </div>

      {out ? (
        <p className="rounded-2xl border border-warning/30 bg-warning-bg px-4 py-3 text-[13px] font-medium text-warning">
          This product is currently out of stock. Contact support and we will let you know when it
          returns.
        </p>
      ) : product.stockStatus === "low" ? (
        <p className="rounded-2xl border border-warning/30 bg-warning-bg px-4 py-3 text-[13px] font-medium text-warning">
          Low stock — order soon to secure yours.
        </p>
      ) : (
        <p className="text-[13px] text-muted">
          In stock. Ships in 1–3 business days. Cash on delivery available.
        </p>
      )}
    </div>
  );
}
