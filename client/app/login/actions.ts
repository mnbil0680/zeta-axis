"use server";

import { redirect } from "next/navigation";
import { ApiError, login } from "@/lib/api/client";
import type { FormFieldErrors } from "@/lib/api/types";
import { safeNextPath } from "@/lib/auth/redirect";
import { createSession } from "@/lib/auth/session";

export type LoginState =
  | {
      status: "error";
      message: string;
      fieldErrors?: FormFieldErrors;
    }
  | undefined;

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  let result;
  try {
    result = await login({ email, password });
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        status: "error",
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      };
    }
    console.error("[loginAction]", error);
    return {
      status: "error",
      message: "We could not sign you in right now. Please try again in a moment.",
    };
  }

  await createSession(result.accessToken);

  if (result.user.mustChangePassword) {
    redirect("/dashboard/profile?change=required");
  }

  redirect(safeNextPath(String(formData.get("next") ?? "")));
}
