import type {
  AccountRequestStatus,
  AuthenticatedUser,
  OrderStatus,
  Permission,
  RequestableRole,
  Role,
  ServiceRequestStatus,
} from "@/lib/api/types";

export const ROLE_LABELS: Record<Role, string> = {
  SuperAdmin: "SuperAdmin",
  Admin: "Admin",
  Moderator: "Moderator",
  Supplier: "Supplier",
  PrintVendor: "PrintVendor",
  Delivery: "Delivery",
  User: "User",
};

export const REQUESTABLE_ROLE_OPTIONS: Array<{
  value: RequestableRole;
  label: string;
  description: string;
}> = [
  {
    value: "User",
    label: "Customer account",
    description: "Track your own orders and service requests in one place.",
  },
  {
    value: "Supplier",
    label: "Supplier",
    description: "Supply blank goods and materials for the ZetaAxis production flow.",
  },
  {
    value: "PrintVendor",
    label: "Print vendor",
    description: "Receive production work and update print/quality stages.",
  },
  {
    value: "Delivery",
    label: "Delivery partner",
    description: "Handle dispatch queues and update delivery milestones.",
  },
  {
    value: "Moderator",
    label: "Moderator",
    description: "Review service requests and keep catalog operations moving.",
  },
  {
    value: "Admin",
    label: "Administrator",
    description: "Manage orders, service requests and day-to-day operations.",
  },
];

export const ROLE_BADGE_CLASS: Record<Role, string> = {
  SuperAdmin: "border-brand/25 bg-brand-50 text-brand-700",
  Admin: "border-info/25 bg-info-bg text-info",
  Moderator: "border-warning/30 bg-warning-bg text-warning-strong",
  Supplier: "border-success/25 bg-success-bg text-success-strong",
  PrintVendor: "border-brand/25 bg-brand-50 text-brand",
  Delivery: "border-info/25 bg-info-bg text-info",
  User: "border-border bg-surface text-ink-700",
};

export const PERMISSION_LABELS: Record<Permission, string> = {
  "dashboard:view": "View dashboard",
  "profile:manage": "Manage own profile and password",
  "users:manage": "Manage users and roles",
  "account_requests:review": "Review account requests",
  "catalog:manage": "Manage catalog and settings",
  "catalog:moderate": "Moderate catalog",
  "orders:read": "View orders",
  "orders:read_all": "View all orders",
  "orders:read_own": "View own orders",
  "orders:update": "Update any order status",
  "orders:update_production": "Update production statuses",
  "orders:update_delivery": "Update delivery statuses",
  "service_requests:read": "View service requests",
  "service_requests:read_all": "View all service requests",
  "service_requests:read_own": "View own service requests",
  "service_requests:update": "Update service request statuses",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  received: "Received",
  confirmed: "Confirmed",
  design_approved: "Design approved",
  in_production: "In production",
  quality_check: "Quality check",
  ready_for_shipment: "Ready for shipment",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_CLASS: Record<OrderStatus, string> = {
  received: "border-brand/25 bg-brand-50 text-brand-700",
  confirmed: "border-brand/25 bg-brand-50 text-brand-700",
  design_approved: "border-success/25 bg-success-bg text-success-strong",
  in_production: "border-success/25 bg-success-bg text-success-strong",
  quality_check: "border-info/25 bg-info-bg text-info",
  ready_for_shipment: "border-warning/30 bg-warning-bg text-warning-strong",
  out_for_delivery: "border-info/25 bg-info-bg text-info",
  delivered: "border-success/25 bg-success-bg text-success-strong",
  completed: "border-success/25 bg-success-bg text-success-strong",
  cancelled: "border-danger/25 bg-danger-bg text-danger",
};

export const SERVICE_REQUEST_STATUS_LABELS: Record<ServiceRequestStatus, string> = {
  new: "New",
  in_review: "In review",
  contacted: "Contacted",
  closed: "Closed",
};

export const SERVICE_REQUEST_STATUS_CLASS: Record<ServiceRequestStatus, string> = {
  new: "border-brand/25 bg-brand-50 text-brand-700",
  in_review: "border-warning/30 bg-warning-bg text-warning-strong",
  contacted: "border-info/25 bg-info-bg text-info",
  closed: "border-border bg-surface text-ink-500",
};

export const ACCOUNT_REQUEST_STATUS_LABELS: Record<AccountRequestStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export function hasPermission(
  user: Pick<AuthenticatedUser, "permissions">,
  permission: Permission,
): boolean {
  return user.permissions.includes(permission);
}

export function hasAnyPermission(
  user: Pick<AuthenticatedUser, "permissions">,
  permissions: readonly Permission[],
): boolean {
  return permissions.some((permission) => user.permissions.includes(permission));
}

export function allowedOrderStatuses(
  permissions: readonly Permission[],
): OrderStatus[] {
  if (permissions.includes("orders:update")) {
    return [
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
    ];
  }
  if (permissions.includes("orders:update_production")) {
    return ["design_approved", "in_production", "quality_check"];
  }
  if (permissions.includes("orders:update_delivery")) {
    return ["out_for_delivery", "delivered", "completed"];
  }
  return [];
}

export function roleInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ZA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
