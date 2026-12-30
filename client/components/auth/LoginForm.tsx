"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { loginAction, type LoginState } from "@/app/login/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    loginAction,
    undefined,
  );
  const errors = state?.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      {state?.status === "error" ? (
        <p
          role="alert"
          className="rounded-2xl border border-danger/30 bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-4">
        <Input
          id="login-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="username"
          placeholder="you@zetaaxis.com"
          required
          error={errors?.email?.[0]}
        />
        <Input
          id="login-password"
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          error={errors?.password?.[0]}
        />
      </div>

      <Button type="submit" size="lg" loading={pending} className="w-full">
        <LockKeyhole className="size-4" aria-hidden />
        Sign in to dashboard
        <ArrowRight className="size-4" aria-hidden />
      </Button>

      <p className="text-center text-sm text-muted">
        Need an account?{" "}
        <Link
          href="/request-account"
          className="font-semibold text-brand transition-colors hover:text-brand-700"
        >
          Request access
        </Link>
      </p>
    </form>
  );
}
