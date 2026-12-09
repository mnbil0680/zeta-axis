"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart, cartKey } from "@/components/cart/CartProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonStyles } from "@/components/ui/button-styles";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

export function CartView({ freeShippingThreshold }: { freeShippingThreshold: number }) {
  const { items, hydrated, subtotal, remove, setQty, clear } = useCart();
  const { toast } = useToast();

  if (!hydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]" aria-hidden>
        <div className="h-64 animate-pulse rounded-3xl bg-white" />
        <div className="h-64 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Browse the official store to find something you love, or request a custom product."
        actionHref="/store"
        actionLabel="Start shopping"
        icon={<ShoppingBag className="size-6" aria-hidden />}
      />
    );
  }

  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <section aria-label="Cart items" className="rounded-3xl border border-border bg-white p-4 sm:p-5">
        <ul className="divide-y divide-border">
          {items.map((item) => {
            const key = cartKey(item);
            return (
              <li key={key} className="flex gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4">
                <Link
                  href={`/products/${item.slug}`}
                  className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-surface sm:size-24"
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center bg-[linear-gradient(145deg,#efe7fd,#e4ecff)] text-brand/50">
                      <ShoppingBag className="size-7" aria-hidden />
                    </span>
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        className="line-clamp-2 text-sm font-semibold text-foreground hover:text-brand"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        {[item.size && `Size ${item.size}`, item.color].filter(Boolean).join(" · ") ||
                          "One size"}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-brand">
                      {formatPrice(item.price * item.qty)}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div className="inline-flex items-center rounded-full border border-border">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => setQty(key, item.qty - 1)}
                        disabled={item.qty <= 1}
                        className="grid size-8 place-items-center rounded-full text-foreground transition-colors hover:bg-brand-soft disabled:opacity-40"
                      >
                        <Minus className="size-3.5" aria-hidden />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => setQty(key, item.qty + 1)}
                        disabled={item.qty >= 20}
                        className="grid size-8 place-items-center rounded-full text-foreground transition-colors hover:bg-brand-soft disabled:opacity-40"
                      >
                        <Plus className="size-3.5" aria-hidden />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        remove(key);
                        toast({ title: "Removed from cart", description: item.name, tone: "info" });
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-danger"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <Link href="/store" className={buttonStyles("ghost", "sm")}>
            ← Continue shopping
          </Link>
          <button
            type="button"
            onClick={clear}
            className="text-xs font-semibold text-muted transition-colors hover:text-danger"
          >
            Clear cart
          </button>
        </div>
      </section>

      <aside className="rounded-3xl border border-border bg-white p-5 shadow-card lg:sticky lg:top-24">
        <h2 className="text-lg font-bold tracking-tight text-foreground">Order summary</h2>

        <dl className="mt-4 flex flex-col gap-2.5 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-semibold text-foreground">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted">Shipping</dt>
            <dd className="text-muted">Calculated at checkout</dd>
          </div>
        </dl>

        {remaining > 0 ? (
          <p className="mt-3 rounded-xl bg-brand-soft px-3 py-2 text-[12px] font-medium text-brand-700">
            Spend {formatPrice(remaining)} more for free delivery.
          </p>
        ) : (
          <p className="mt-3 rounded-xl bg-success-bg px-3 py-2 text-[12px] font-semibold text-success">
            You qualify for free delivery.
          </p>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <span className="text-base font-bold text-foreground">Total</span>
          <span className="text-xl font-extrabold text-brand">{formatPrice(subtotal)}</span>
        </div>

        <Link href="/checkout" className={buttonStyles("primary", "lg", "mt-5 w-full")}>
          Proceed to checkout
        </Link>
        <p className="mt-3 text-center text-[12px] leading-5 text-muted">
          Guest checkout · No account needed · Cash on delivery
        </p>
      </aside>
    </div>
  );
}
