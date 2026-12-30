"use server";

import { revalidatePath } from "next/cache";
import {
  ApiError,
  approveAccountRequest,
  rejectAccountRequest,
} from "@/lib/api/client";
import type { PublicUser } from "@/lib/api/types";
import { getAuthenticatedSession, type AuthSession } from "@/lib/auth/session";

type ReviewSessionResult =
  | { ok: true; session: AuthSession }
  | { ok: false; error: string };

export type ApproveAccountRequestState =
  | {
      status: "success";
      message: string;
      account: PublicUser;
      temporaryPassword: string;
    }
  | { status: "error"; message: string }
  | undefined;

export type RejectAccountRequestState =
  | { status: "success"; message: string }
  | { status: "error"; message: string }
  | undefined;

async function reviewSession(): Promise<ReviewSessionResult> {
  const session = await getAuthenticatedSession();
  if (!session) return { ok: false, error: "Your session has expired. Please sign in again." };
  if (!session.user.permissions.includes("account_requests:review")) {
    return { ok: false, error: "You do not have permission to review account requests." };
  }
  return { ok: true, session };
}

export async function approveAccountRequestAction(
  _previous: ApproveAccountRequestState,
  formData: FormData,
): Promise<ApproveAccountRequestState> {
  const auth = await reviewSession();
  if (!auth.ok) return { status: "error", message: auth.error };

  const requestId = String(formData.get("requestId") ?? "").trim();
  if (!requestId) return { status: "error", message: "Account request reference is missing." };

  try {
    const result = await approveAccountRequest(requestId, auth.session.token);
    revalidatePath("/dashboard");
    // Keep this route's client state so the one-time temporary password remains
    // visible until the SuperAdmin copies it; the queue refreshes on next visit.
    revalidatePath("/dashboard/users");
    return {
      status: "success",
      message: "Account created. Share the temporary password securely — it is shown only once.",
      account: result.account,
      temporaryPassword: result.temporaryPassword,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return { status: "error", message: error.message };
    }
    console.error("[approveAccountRequestAction]", error);
    return {
      status: "error",
      message: "We could not approve this request right now. Please try again.",
    };
  }
}

export async function rejectAccountRequestAction(
  _previous: RejectAccountRequestState,
  formData: FormData,
): Promise<RejectAccountRequestState> {
  const auth = await reviewSession();
  if (!auth.ok) return { status: "error", message: auth.error };

  const requestId = String(formData.get("requestId") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  if (!requestId) return { status: "error", message: "Account request reference is missing." };

  try {
    await rejectAccountRequest(requestId, note, auth.session.token);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/account-requests");
    return { status: "success", message: "Request rejected." };
  } catch (error) {
    if (error instanceof ApiError) {
      return { status: "error", message: error.message };
    }
    console.error("[rejectAccountRequestAction]", error);
    return {
      status: "error",
      message: "We could not reject this request right now. Please try again.",
    };
  }
}
