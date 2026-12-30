"use server";

import { revalidatePath } from "next/cache";
import { ApiError, createUser, updateUserStatus } from "@/lib/api/client";
import type { FormFieldErrors, PublicUser, UserStatus } from "@/lib/api/types";
import { getAuthenticatedSession, type AuthSession } from "@/lib/auth/session";

type ManageSessionResult =
  | { ok: true; session: AuthSession }
  | { ok: false; error: string };

export type CreateUserState =
  | { status: "success"; message: string; user: PublicUser }
  | { status: "error"; message: string; fieldErrors?: FormFieldErrors }
  | undefined;

export type UpdateUserStatusState =
  | { status: "success"; message: string }
  | { status: "error"; message: string }
  | undefined;

async function manageSession(): Promise<ManageSessionResult> {
  const session = await getAuthenticatedSession();
  if (!session) return { ok: false, error: "Your session has expired. Please sign in again." };
  if (!session.user.permissions.includes("users:manage")) {
    return { ok: false, error: "You do not have permission to manage user accounts." };
  }
  return { ok: true, session };
}

export async function createUserAction(
  _previous: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  const auth = await manageSession();
  if (!auth.ok) return { status: "error", message: auth.error };

  const payload = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    role: String(formData.get("role") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  try {
    const user = await createUser(payload, auth.session.token);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/users");
    return {
      status: "success",
      message: `Account created for ${user.name} (${user.email}) as ${user.role}.`,
      user,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        status: "error",
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      };
    }
    console.error("[createUserAction]", error);
    return {
      status: "error",
      message: "We could not create this account right now. Please try again.",
    };
  }
}

export async function updateUserStatusAction(
  _previous: UpdateUserStatusState,
  formData: FormData,
): Promise<UpdateUserStatusState> {
  const auth = await manageSession();
  if (!auth.ok) return { status: "error", message: auth.error };

  const userId = String(formData.get("userId") ?? "").trim();
  const rawStatus = String(formData.get("status") ?? "").trim();
  if (!userId || (rawStatus !== "active" && rawStatus !== "suspended")) {
    return { status: "error", message: "Account update request is missing or invalid." };
  }

  try {
    const updated = await updateUserStatus(
      userId,
      rawStatus as UserStatus,
      auth.session.token,
    );
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/users");
    return {
      status: "success",
      message:
        updated.status === "suspended"
          ? `${updated.name}'s account has been suspended.`
          : `${updated.name}'s account has been reactivated.`,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return { status: "error", message: error.message };
    }
    console.error("[updateUserStatusAction]", error);
    return {
      status: "error",
      message: "We could not update this account right now. Please try again.",
    };
  }
}
