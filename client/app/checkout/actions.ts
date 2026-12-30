"use server";

import { redirect } from "next/navigation";
import { ApiError, createOrder } from "@/lib/api/client";
import type { FormFieldErrors } from "@/lib/api/types";

export type CheckoutState =
  | {
      status: "error";
      message: string;
      fieldErrors?: FormFieldErrors;
    }
  | undefined;

export async function submitOrder(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const raw = Object.fromEntries(formData);

  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { status: "error", message: "Your cart could not be read. Please refresh and try again." };
  }

  let result: { orderId: string; token: string };
  try {
    result = await createOrder({ ...raw, items });
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        status: "error",
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      };
    }
    console.error("[submitOrder]", error);
    return {
      status: "error",
      message: "We could not place your order right now. Please try again in a moment.",
    };
  }

  redirect(`/order/confirmation/${result.orderId}?t=${result.token}`);
}
