"use server";

import { revalidatePath } from "next/cache";
import { ApiError, updateServiceRequestStatus } from "@/lib/api/client";
import type { ServiceRequestStatus } from "@/lib/api/types";
import { getAuthenticatedSession } from "@/lib/auth/session";

export type UpdateServiceRequestState =
  | { status: "success"; message: string }
  | { status: "error"; message: string }
  | undefined;

export async function updateServiceRequestStatusAction(
  _previous: UpdateServiceRequestState,
  formData: FormData,
): Promise<UpdateServiceRequestState> {
  const session = await getAuthenticatedSession();
  if (!session) {
    return { status: "error", message: "Your session has expired. Please sign in again." };
  }
  if (!session.user.permissions.includes("service_requests:update")) {
    return {
      status: "error",
      message: "Your role cannot update service request statuses.",
    };
  }

  const requestId = String(formData.get("requestId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  if (!requestId || !status) {
    return { status: "error", message: "Choose a status before updating the request." };
  }

  try {
    const updated = await updateServiceRequestStatus(
      requestId,
      status as ServiceRequestStatus,
      session.token,
    );
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/service-requests");
    return {
      status: "success",
      message: `Request ${updated.requestId} updated to ${updated.status.replace(/_/g, " ")}.`,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return { status: "error", message: error.message };
    }
    console.error("[updateServiceRequestStatusAction]", error);
    return {
      status: "error",
      message: "We could not update this service request right now. Please try again.",
    };
  }
}
