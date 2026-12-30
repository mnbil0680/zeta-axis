"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Send } from "lucide-react";
import {
  submitAccountRequestAction,
  type RequestAccountState,
} from "@/app/request-account/actions";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { REQUESTABLE_ROLE_OPTIONS } from "@/lib/auth/roles";
import type { RequestableRole } from "@/lib/api/types";

export function RequestAccountForm() {
  const [state, formAction, pending] = useActionState<RequestAccountState, FormData>(
    submitAccountRequestAction,
    undefined,
  );
  const [role, setRole] = useState<RequestableRole>("User");
  const errors = state?.status === "error" ? state.fieldErrors : undefined;
  const selectedRole = REQUESTABLE_ROLE_OPTIONS.find((option) => option.value === role);

  if (state?.status === "success") {
    return (
      <div className="rounded-3xl border border-success/30 bg-white p-6 text-center shadow-card sm:p-8">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-bg text-success">
          <CheckCircle2 className="size-7" aria-hidden />
        </span>
        <h2 className="mt-4 text-xl font-bold tracking-tight">Request received</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Your request is now waiting for SuperAdmin review. You will receive your account
          credentials once it is approved. Keep this reference:
        </p>
        <p className="mt-3 inline-flex rounded-xl border border-border bg-surface px-4 py-2 font-mono text-sm font-semibold text-foreground">
          {state.requestId}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href="/" className={buttonStyles("secondary", "md")}>
            Back to store
          </Link>
          <Link href="/login" className={buttonStyles("primary", "md")}>
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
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
          id="request-full-name"
          name="fullName"
          label="Full name"
          autoComplete="name"
          placeholder="Your full name"
          required
          error={errors?.fullName?.[0]}
        />
        <Input
          id="request-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          error={errors?.email?.[0]}
        />
        <Input
          id="request-phone"
          name="phone"
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01X XXXX XXXX"
          required
          error={errors?.phone?.[0]}
        />
        <Input
          id="request-organization"
          name="organization"
          label="Organization (optional)"
          placeholder="Company or studio"
          error={errors?.organization?.[0]}
        />
        <Select
          id="request-role"
          name="requestedRole"
          label="Account type"
          required
          value={role}
          onChange={(event) => setRole(event.target.value as RequestableRole)}
          error={errors?.requestedRole?.[0]}
          containerClassName="sm:col-span-2"
        >
          {REQUESTABLE_ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      {selectedRole ? (
        <p className="rounded-2xl border border-brand/15 bg-brand-50/60 px-4 py-3 text-sm leading-6 text-ink-700">
          <strong className="font-semibold text-foreground">{selectedRole.label}:</strong>{" "}
          {selectedRole.description}
        </p>
      ) : null}

      <Textarea
        id="request-reason"
        name="reason"
        label="Why do you need this account?"
        placeholder="Tell us about your business, what you will manage, and anything the SuperAdmin should know."
        required
        error={errors?.reason?.[0]}
      />

      <Button type="submit" size="lg" loading={pending} className="w-full">
        <Send className="size-4" aria-hidden />
        Submit account request
      </Button>
      <p className="text-center text-xs leading-5 text-muted">
        Accounts are created only after SuperAdmin review. Never share passwords in this form.
      </p>
    </form>
  );
}
