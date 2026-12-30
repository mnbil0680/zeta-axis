"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { actionButtonClass, cn } from "./utils";

export function CartButton({ className }: { className?: string }) {
  const { count, hydrated } = useCart();
  const visibleCount = hydrated ? count : 0;

  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart, ${visibleCount} ${visibleCount === 1 ? "item" : "items"}`}
      className={cn(actionButtonClass, className)}
    >
      <ShoppingCart className="size-5" aria-hidden />
      {visibleCount > 0 ? (
        <span
          aria-hidden
          className="absolute right-0 top-0 grid min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold leading-4 text-brand-foreground"
        >
          {visibleCount > 99 ? "99+" : visibleCount}
        </span>
      ) : null}
    </Link>
  );
}
