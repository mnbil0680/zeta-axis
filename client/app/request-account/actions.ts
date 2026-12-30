"use server";

import { ApiError, submitAccountRequest } from "@/lib/api/client";
import type { FormFieldErrors } from "@/lib/api/types";

export type RequestAccountState =
  | {
      status: "error";
      message: string;
      fieldErrors?: FormFieldErrors;
    }
  | {
      status: "success";
      requestId: string;
    }
  | undefined;

export async function submitAccountRequestAction(
  _previous: RequestAccountState,
  formData: FormData,
): Promise<RequestAccountState> {
  const payload = {
    fullName: String(formData.get("fullName") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    requestedRole: String(formData.get("requestedRole") ?? ""),
    organization: String(formData.get("organization") ?? "").trim(),
    reason: String(formData.get("reason") ?? "").trim(),
  };

  try {
    const result = await submitAccountRequest(payload);
    return { status: "success", requestId: result.requestId };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        status: "error",
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      };
    }
    console.error("[submitAccountRequestAction]", error);
    return {
      status: "error",
      message: "We could not send your request right now. Please try again in a moment.",
    };
  }
}
