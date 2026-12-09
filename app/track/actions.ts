"use server";

import { redirect } from "next/navigation";
import { orderRepository } from "@/lib/data/orders";
import { signOrderToken } from "@/lib/domain/tokens";
import { OrderLookupSchema } from "@/lib/validation/lookup";
import { normalisePhone } from "@/lib/utils";

export type LookupState = { status: "error"; message: string } | undefined;

export async function lookupOrder(
  _previous: LookupState,
  formData: FormData,
): Promise<LookupState> {
  const parsed = OrderLookupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check your details and try again.",
    };
  }

  const order = await orderRepository.findForTracking(parsed.data.orderId);
  const matches =
    order &&
    normalisePhone(order.customer.phone) === normalisePhone(parsed.data.phone);

  if (!order || !matches) {
    return {
      status: "error",
      message:
        "We could not find an order with those details. Check the order ID and the mobile number used at checkout.",
    };
  }

  redirect(`/track/${order.orderId}?t=${signOrderToken(order.orderId)}`);
}
