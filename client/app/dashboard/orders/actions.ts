"use server";

import { revalidatePath } from "next/cache";
import { ApiError, updateOrderStatus } from "@/lib/api/client";
import type { OrderStatus, Permission } from "@/lib/api/types";
import { getAuthenticatedSession } from "@/lib/auth/session";

export type UpdateOrderState =
  | { status: "success"; message: string }
  | { status: "error"; message: string }
  | undefined;

const UPDATE_PERMISSIONS: Permission[] = [
  "orders:update",
  "orders:update_production",
  "orders:update_delivery",
];

export async function updateOrderStatusAction(
  _previous: UpdateOrderState,
  formData: FormData,
): Promise<UpdateOrderState> {
  const session = await getAuthenticatedSession();
  if (!session) {
    return { status: "error", message: "Your session has expired. Please sign in again." };
  }
  if (
    !UPDATE_PERMISSIONS.some((permission) =>
      session.user.permissions.includes(permission),
    )
  ) {
    return { status: "error", message: "Your role cannot update order statuses." };
  }

  const orderId = String(formData.get("orderId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  if (!orderId || !status) {
    return { status: "error", message: "Choose a status before updating the order." };
  }

  try {
    const updated = await updateOrderStatus(
      orderId,
      status as OrderStatus,
      session.token,
    );
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/orders");
    return {
      status: "success",
      message: `Order ${updated.orderId} moved to ${updated.status.replace(/_/g, " ")}.`,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return { status: "error", message: error.message };
    }
    console.error("[updateOrderStatusAction]", error);
    return {
      status: "error",
      message: "We could not update this order right now. Please try again.",
    };
  }
}
