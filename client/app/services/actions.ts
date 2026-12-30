"use server";

import { ApiError, createServiceRequest } from "@/lib/api/client";
import type { FormFieldErrors } from "@/lib/api/types";

export type ServiceRequestState =
  | { status: "success"; requestId: string }
  | { status: "error"; message: string; fieldErrors?: FormFieldErrors }
  | undefined;

export async function submitServiceRequest(
  _previous: ServiceRequestState,
  formData: FormData,
): Promise<ServiceRequestState> {
  try {
    const { requestId } = await createServiceRequest(Object.fromEntries(formData));
    return { status: "success", requestId };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        status: "error",
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      };
    }
    console.error("[submitServiceRequest]", error);
    return {
      status: "error",
      message: "We could not submit your request right now. Please try again in a moment.",
    };
  }
}
