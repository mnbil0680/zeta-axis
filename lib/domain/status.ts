export const STATUSES = [
  "received",
  "confirmed",
  "design_approved",
  "in_production",
  "quality_check",
  "ready_for_shipment",
  "out_for_delivery",
  "delivered",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof STATUSES)[number];

export type OrderType = "ready_made" | "custom";

export type StatusTone = "brand" | "success" | "info" | "warning" | "danger";

export const STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; tone: StatusTone }
> = {
  received: {
    label: "Order Received",
    description: "We have your order and will confirm it shortly.",
    tone: "brand",
  },
  confirmed: {
    label: "Order Confirmed",
    description: "Your order is confirmed and being prepared.",
    tone: "brand",
  },
  design_approved: {
    label: "Design Approved",
    description: "Your design is confirmed.",
    tone: "success",
  },
  in_production: {
    label: "In Production",
    description: "Your product is being manufactured and customised.",
    tone: "success",
  },
  quality_check: {
    label: "Quality Check",
    description: "We are making sure everything meets our quality standards.",
    tone: "info",
  },
  ready_for_shipment: {
    label: "Ready for Shipment",
    description: "Your order is packed and waiting for the courier.",
    tone: "info",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    description: "Preparing your package for delivery.",
    tone: "info",
  },
  delivered: {
    label: "Delivered",
    description: "Arriving at your doorstep.",
    tone: "success",
  },
  completed: {
    label: "Order Completed",
    description: "Delivery confirmed. Thank you for choosing ZetaAxis.",
    tone: "success",
  },
  cancelled: {
    label: "Cancelled",
    description: "This order was cancelled.",
    tone: "danger",
  },
};

/** Customer-facing steps, per order type (docs/04 §7.6). */
export const FLOW: Record<OrderType, OrderStatus[]> = {
  custom: ["design_approved", "in_production", "quality_check", "out_for_delivery", "delivered"],
  ready_made: ["received", "confirmed", "out_for_delivery", "delivered"],
};

export type TimelineStep = {
  key: OrderStatus;
  label: string;
  description: string;
  at?: string;
  state: "done" | "current" | "upcoming";
};

type Timestamps = Partial<Record<OrderStatus, string>>;

/**
 * Builds a timeline from staff-entered timestamps. The furthest step with a
 * timestamp (or matching the current status) is "current"; earlier steps are
 * "done", later ones "upcoming".
 */
export function buildTimeline(
  orderType: OrderType,
  status: OrderStatus,
  timestamps: Timestamps,
): TimelineStep[] {
  const flow = FLOW[orderType];
  const statusIndex = flow.indexOf(status);
  const completedIndex = flow.reduce((furthest, step, index) => {
    return timestamps[step] ? index : furthest;
  }, -1);
  const activeIndex = Math.max(statusIndex, completedIndex);

  return flow.map((step, index) => {
    const at = timestamps[step];
    let state: TimelineStep["state"] = "upcoming";
    if (at || index < activeIndex) state = "done";
    if (index === activeIndex && status !== "delivered" && status !== "completed") state = "current";
    if (index === activeIndex && (status === "delivered" || status === "completed")) state = "done";

    return {
      key: step,
      label: STATUS_META[step].label,
      description: STATUS_META[step].description,
      at,
      state,
    };
  });
}
