"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import {
  changePasswordAction,
  type ChangePasswordState,
} from "@/app/dashboard/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState<ChangePasswordState, FormData>(
    changePasswordAction,
    undefined,
  );
  const errors = state?.status === "error" ? state.fieldErrors : undefined;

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
      {state?.status === "success" ? (
        <p
          role="status"
          className="rounded-2xl border border-success/30 bg-success-bg px-4 py-3 text-sm font-medium text-success-strong"
        >
          {state.message}
        </p>
      ) : null}

      <Input
        id="current-password"
        name="currentPassword"
        label="Current password"
        type="password"
        autoComplete="current-password"
        required
        error={errors?.currentPassword?.[0]}
      />
      <Input
        id="new-password"
        name="newPassword"
        label="New password"
        type="password"
        autoComplete="new-password"
        required
        hint="At least 8 characters, including a letter and a number."
        error={errors?.newPassword?.[0]}
      />
      <Input
        id="confirm-password"
        name="confirmPassword"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        required
        error={errors?.confirmPassword?.[0]}
      />
      <Button type="submit" loading={pending} className="w-full sm:w-fit">
        <KeyRound className="size-4" aria-hidden />
        Update password
      </Button>
    </form>
  );
}
