"use server";

import { redirect } from "next/navigation";
import { getCatalog } from "@/lib/data/catalog";
import {
  linesFromPricedCart,
  orderRepository,
  summariseLines,
  type NewOrder,
} from "@/lib/data/orders";
import { orderIdFromSubmission } from "@/lib/domain/ids";
import { OrderError, orderErrorMessage, priceCart } from "@/lib/domain/pricing";
import { signOrderToken } from "@/lib/domain/tokens";
import { CheckoutSchema, fieldErrorsFrom, type FormFieldErrors } from "@/lib/validation/checkout";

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

  const parsed = CheckoutSchema.safeParse({ ...raw, items });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const data = parsed.data;

  // Honeypot + minimum fill time are cheap bot heuristics.
  if (Date.now() - data.openedAt < 3000) {
    return { status: "error", message: "Please take a moment to review your order, then try again." };
  }

  let orderId: string;
  try {
    const catalog = await getCatalog();
    const priced = priceCart(data.items, catalog, data.governorate);
    orderId = orderIdFromSubmission(data.submissionId);

    const exists = await orderRepository.exists(orderId);
    if (!exists) {
      const rate = catalog.shipping.find((entry) => entry.governorate === data.governorate);
      const eta = new Date();
      eta.setDate(eta.getDate() + (rate?.etaMaxDays ?? 7));
      const lines = linesFromPricedCart(priced);
      const orderType = data.items.some((item) => {
        const product = catalog.products.find((candidate) => candidate.id === item.productId);
        return product?.isCustomizable;
      })
        ? "custom"
        : "ready_made";

      const order: NewOrder = {
        orderId,
        submissionId: data.submissionId,
        createdAt: new Date().toISOString(),
        orderType,
        customer: {
          name: data.name,
          phone: data.phone,
          email: data.email || undefined,
        },
        address: {
          governorate: data.governorate,
          city: data.city,
          line: data.address,
          notes: data.notes || undefined,
        },
        paymentMethod: "cod",
        lines,
        subtotal: priced.subtotal,
        shipping: priced.shipping,
        total: priced.total,
        itemsSummary: summariseLines(lines),
        etaDate: eta.toISOString(),
      };

      await orderRepository.create(order);
    }
  } catch (error) {
    if (error instanceof OrderError) {
      return { status: "error", message: orderErrorMessage(error.code, error.detail) };
    }
    console.error("[submitOrder]", error);
    return {
      status: "error",
      message: "We could not place your order right now. Please try again in a moment.",
    };
  }

  redirect(`/order/confirmation/${orderId}?t=${signOrderToken(orderId)}`);
}
