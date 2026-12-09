"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Lock, ShoppingBag, Truck } from "lucide-react";
import { submitOrder, type CheckoutState } from "@/app/checkout/actions";
import { useCart } from "@/components/cart/CartProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { formatPrice } from "@/lib/utils";

export type GovernorateRate = {
  name: string;
  fee: number;
  etaMinDays: number;
  etaMaxDays: number;
};

export function CheckoutForm({
  governorates,
  freeShippingThreshold,
}: {
  governorates: GovernorateRate[];
  freeShippingThreshold: number;
}) {
  const { items, hydrated, subtotal } = useCart();
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(
    submitOrder,
    undefined,
  );
  const [governorate, setGovernorate] = useState(governorates[0]?.name ?? "");
  const submissionIdRef = useRef<HTMLInputElement>(null);
  const openedAtRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Stamp the anti-bot fields in the DOM after mount so the server-rendered
    // HTML stays deterministic and hydration never mismatches.
    if (submissionIdRef.current) submissionIdRef.current.value = window.crypto.randomUUID();
    if (openedAtRef.current) openedAtRef.current.value = String(Date.now());
  }, [hydrated]);

  if (!hydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]" aria-hidden>
        <div className="h-[520px] animate-pulse rounded-3xl bg-white" />
        <div className="h-72 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add a product to your cart before checking out."
        actionHref="/store"
        actionLabel="Browse the store"
        icon={<ShoppingBag className="size-6" aria-hidden />}
      />
    );
  }

  const rate = governorates.find((entry) => entry.name === governorate);
  const shipping =
    freeShippingThreshold > 0 && subtotal >= freeShippingThreshold ? 0 : (rate?.fee ?? 0);
  const total = subtotal + shipping;
  const errors = state?.fieldErrors;

  const itemPayload = JSON.stringify(
    items.map((item) => ({
      productId: item.productId,
      size: item.size,
      color: item.color,
      qty: item.qty,
    })),
  );

  return (
    <form action={formAction} className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <input type="hidden" name="items" value={itemPayload} />
      <input type="hidden" name="submissionId" ref={submissionIdRef} defaultValue="" />
      <input type="hidden" name="openedAt" ref={openedAtRef} defaultValue="" />
      <div className="sr-only" aria-hidden>
        <label htmlFor="checkout-honeypot">Leave this field empty</label>
        <input id="checkout-honeypot" name="honeypot" tabIndex={-1} autoComplete="off" />
      </div>

      <section className="flex flex-col gap-6 rounded-3xl border border-border bg-white p-5 sm:p-6">
        {state?.status === "error" ? (
          <p
            role="alert"
            className="rounded-2xl border border-danger/30 bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
          >
            {state.message}
          </p>
        ) : null}

        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">Delivery details</h2>
          <p className="mt-1 text-sm text-muted">
            We only use these details to deliver your order.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="name"
            name="name"
            label="Full name"
            autoComplete="name"
            required
            placeholder="Your full name"
            error={errors?.name?.[0]}
            containerClassName="sm:col-span-2"
          />
          <Input
            id="phone"
            name="phone"
            label="Mobile number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="01X XXXX XXXX"
            hint="Egyptian mobile, e.g. 010 1234 5678"
            error={errors?.phone?.[0]}
          />
          <Input
            id="email"
            name="email"
            label="Email (optional)"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors?.email?.[0]}
          />
          <Select
            id="governorate"
            name="governorate"
            label="Governorate"
            required
            value={governorate}
            onChange={(event) => setGovernorate(event.target.value)}
            error={errors?.governorate?.[0]}
          >
            {governorates.map((entry) => (
              <option key={entry.name} value={entry.name}>
                {entry.name}
              </option>
            ))}
          </Select>
          <Input
            id="city"
            name="city"
            label="City / area"
            autoComplete="address-level2"
            required
            placeholder="e.g. New Cairo"
            error={errors?.city?.[0]}
          />
          <Textarea
            id="address"
            name="address"
            label="Street address"
            autoComplete="street-address"
            required
            placeholder="Building, street, floor, apartment"
            error={errors?.address?.[0]}
            containerClassName="sm:col-span-2"
          />
          <Textarea
            id="notes"
            name="notes"
            label="Order notes (optional)"
            placeholder="Landmark, preferred delivery time, gift note…"
            error={errors?.notes?.[0]}
            containerClassName="sm:col-span-2"
          />
        </div>

        <fieldset className="border-t border-border pt-5">
          <legend className="text-sm font-semibold text-foreground">Payment method</legend>
          <div className="mt-3 flex flex-col gap-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-brand/30 bg-brand-soft/50 p-3.5">
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                defaultChecked
                className="mt-0.5 size-4 accent-brand"
              />
              <span>
                <span className="block text-sm font-semibold text-foreground">
                  Cash on delivery
                </span>
                <span className="mt-0.5 block text-[13px] text-muted">
                  Pay the courier when your order arrives. We will confirm by phone first.
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <Button
          type="submit"
          size="lg"
          loading={pending}
          disabled={!hydrated}
          className="w-full"
        >
          <Lock className="size-4" aria-hidden />
          Place order
        </Button>
        <p className="text-center text-[12px] leading-5 text-muted">
          By placing your order you agree to our{" "}
          <Link href="/terms" className="underline hover:text-brand">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-brand">
            privacy policy
          </Link>
          .
        </p>
      </section>

      <aside className="rounded-3xl border border-border bg-white p-5 shadow-card lg:sticky lg:top-24">
        <h2 className="text-lg font-bold tracking-tight text-foreground">Order review</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.size}-${item.color}`}
              className="flex items-center gap-3"
            >
              <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-surface">
                {item.image ? (
                  <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                ) : (
                  <span className="grid h-full w-full place-items-center bg-[linear-gradient(145deg,#efe7fd,#e4ecff)] text-brand/50">
                    <ShoppingBag className="size-5" aria-hidden />
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 block text-[13px] font-semibold text-foreground">
                  {item.name}
                </span>
                <span className="block text-[11px] text-muted">
                  {item.qty} × {formatPrice(item.price)}
                  {[item.size, item.color].filter(Boolean).length
                    ? ` · ${[item.size, item.color].filter(Boolean).join(", ")}`
                    : ""}
                </span>
              </span>
              <span className="text-[13px] font-semibold text-foreground">
                {formatPrice(item.price * item.qty)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-semibold text-foreground">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Shipping</dt>
            <dd className="font-semibold text-foreground">
              {shipping === 0 ? "Free" : formatPrice(shipping)}
            </dd>
          </div>
        </dl>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <span className="text-base font-bold text-foreground">Total</span>
          <span className="text-xl font-extrabold text-brand">{formatPrice(total)}</span>
        </div>

        {rate ? (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-surface px-3 py-2 text-[12px] text-muted">
            <Truck className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden />
            Delivery to {rate.name} in {rate.etaMinDays}–{rate.etaMaxDays} days.
          </p>
        ) : null}

        <Link href="/cart" className="mt-4 block text-center text-xs font-semibold text-brand hover:text-brand-700">
          Edit cart
        </Link>
      </aside>
    </form>
  );
}
