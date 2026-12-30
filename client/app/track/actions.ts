"use server";

import { redirect } from "next/navigation";
import { ApiError, lookupOrder as requestOrderLookup } from "@/lib/api/client";

export type LookupState = { status: "error"; message: string } | undefined;

export async function lookupOrder(
  _previous: LookupState,
  formData: FormData,
): Promise<LookupState> {
  let result: { orderId: string; token: string };
  try {
    result = await requestOrderLookup(Object.fromEntries(formData));
  } catch (error) {
    if (error instanceof ApiError) {
      return { status: "error", message: error.message };
    }
    console.error("[lookupOrder]", error);
    return {
      status: "error",
      message: "We could not look up your order right now. Please try again in a moment.",
    };
  }

  redirect(`/track/${result.orderId}?t=${result.token}`);
}
