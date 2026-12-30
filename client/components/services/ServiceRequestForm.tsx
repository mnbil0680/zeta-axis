"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2, Send } from "lucide-react";
import { submitServiceRequest, type ServiceRequestState } from "@/app/services/actions";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Input, Textarea } from "@/components/ui/Input";
import { useHydrated } from "@/lib/hooks/use-hydrated";

export function ServiceRequestForm({
  serviceId,
  serviceName,
  requestType,
}: {
  serviceId: string;
  serviceName: string;
  requestType: "service" | "custom_order";
}) {
  const [state, formAction, pending] = useActionState<ServiceRequestState, FormData>(
    submitServiceRequest,
    undefined,
  );
  const submissionIdRef = useRef<HTMLInputElement>(null);
  const openedAtRef = useRef<HTMLInputElement>(null);
  const hydrated = useHydrated();
  const errors = state?.status === "error" ? state.fieldErrors : undefined;

  useEffect(() => {
    // Stamp the anti-bot fields after hydration so React's hydration pass
    // cannot clear the uncontrolled hidden inputs.
    if (!hydrated) return;
    if (submissionIdRef.current) submissionIdRef.current.value = window.crypto.randomUUID();
    if (openedAtRef.current) openedAtRef.current.value = String(Date.now());
  }, [hydrated]);

  if (state?.status === "success") {
    return (
      <div className="rounded-3xl border border-success/30 bg-white p-6 text-center shadow-card">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-bg text-success">
          <CheckCircle2 className="size-7" aria-hidden />
        </span>
        <h2 className="mt-4 text-xl font-bold tracking-tight">Request received</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Thanks — your request for <strong className="text-foreground">{serviceName}</strong> is in.
          Our team will contact you within one business day. Your reference is{" "}
          <span className="font-mono font-semibold text-foreground">{state.requestId}</span>.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href="/services" className={buttonStyles("secondary", "md")}>
            Browse other services
          </Link>
          <Link href="/store" className={buttonStyles("primary", "md")}>
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="serviceId" value={serviceId} />
      <input type="hidden" name="requestType" value={requestType} />
      <input type="hidden" name="submissionId" ref={submissionIdRef} defaultValue="" />
      <input type="hidden" name="openedAt" ref={openedAtRef} defaultValue="" />
      <div className="sr-only" aria-hidden>
        <label htmlFor="service-honeypot">Leave this field empty</label>
        <input id="service-honeypot" name="honeypot" tabIndex={-1} autoComplete="off" />
      </div>

      {state?.status === "error" ? (
        <p
          role="alert"
          className="rounded-2xl border border-danger/30 bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
        >
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="service-name"
          name="name"
          label="Your name"
          autoComplete="name"
          required
          placeholder="Full name"
          error={errors?.name?.[0]}
        />
        <Input
          id="service-phone"
          name="phone"
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          placeholder="01X XXXX XXXX"
          error={errors?.phone?.[0]}
        />
        <Input
          id="service-email"
          name="email"
          label="Email (optional)"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors?.email?.[0]}
        />
        <Input
          id="service-quantity"
          name="quantity"
          label="Quantity (optional)"
          type="number"
          inputMode="numeric"
          min={1}
          placeholder="e.g. 50"
          error={errors?.quantity?.[0]}
        />
        <Textarea
          id="service-description"
          name="description"
          label="Tell us about your project"
          required
          placeholder="What are you making? Include product, size, colours, deadline and any artwork notes."
          error={errors?.description?.[0]}
          containerClassName="sm:col-span-2"
        />
      </div>

      <Button type="submit" size="lg" loading={pending} disabled={!hydrated} className="w-full">
        <Send className="size-4" aria-hidden />
        Submit request
      </Button>
      <p className="text-center text-[12px] leading-5 text-muted">
        No payment required to request. We will reply with a quote and timeline.
      </p>
    </form>
  );
}
