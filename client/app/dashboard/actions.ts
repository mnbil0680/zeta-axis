"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, changePassword } from "@/lib/api/client";
import type { FormFieldErrors } from "@/lib/api/types";
import { clearSession, getAuthenticatedSession } from "@/lib/auth/session";

export type ChangePasswordState =
  | { status: "success"; message: string }
  | { status: "error"; message: string; fieldErrors?: FormFieldErrors }
  | undefined;

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}

export async function changePasswordAction(
  _previous: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const session = await getAuthenticatedSession();
  if (!session) {
    return { status: "error", message: "Your session has expired. Please sign in again." };
  }

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (newPassword !== confirmPassword) {
    return {
      status: "error",
      message: "The new passwords do not match.",
      fieldErrors: { confirmPassword: ["The new passwords do not match."] },
    };
  }

  try {
    await changePassword({ currentPassword, newPassword }, session.token);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");
    return { status: "success", message: "Password updated. Your account is now secured." };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        status: "error",
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      };
    }
    console.error("[changePasswordAction]", error);
    return {
      status: "error",
      message: "We could not update your password right now. Please try again.",
    };
  }
}
