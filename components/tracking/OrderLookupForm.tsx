"use client";

import { useActionState } from "react";
import { Search } from "lucide-react";
import { lookupOrder, type LookupState } from "@/app/track/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function OrderLookupForm() {
  const [state, formAction, pending] = useActionState<LookupState, FormData>(
    lookupOrder,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state?.status === "error" ? (
        <p
          role="alert"
          className="rounded-2xl border border-danger/30 bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
        >
          {state.message}
        </p>
      ) : null}

      <Input
        id="orderId"
        name="orderId"
        label="Order ID"
        required
        autoComplete="off"
        placeholder="ZA-7K2M9Q4T"
        hint="Find it on your confirmation page or SMS."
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
        hint="The number used when the order was placed."
      />
      <Button type="submit" size="lg" loading={pending} className="w-full">
        <Search className="size-4" aria-hidden />
        Track my order
      </Button>

      {process.env.NODE_ENV !== "production" ? (
        <p className="rounded-xl bg-surface px-3 py-2 text-[11px] leading-5 text-muted">
          Demo order: <span className="font-mono text-foreground">ZA-7K2M9Q4T</span> · phone{" "}
          <span className="font-mono text-foreground">01000000000</span>
        </p>
      ) : null}
    </form>
  );
}
