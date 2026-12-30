import { describe, expect, it } from "vitest";
import {
  ACCOUNT_REQUEST_STATUS_LABELS,
  ORDER_STATUS_CLASS,
  ORDER_STATUS_LABELS,
  PERMISSION_LABELS,
  REQUESTABLE_ROLE_OPTIONS,
  ROLE_BADGE_CLASS,
  ROLE_LABELS,
  SERVICE_REQUEST_STATUS_CLASS,
  SERVICE_REQUEST_STATUS_LABELS,
  allowedOrderStatuses,
  hasAnyPermission,
  hasPermission,
  roleInitials,
} from "@/lib/auth/roles";
import {
  REQUESTABLE_ROLES,
  ROLES,
  SERVICE_REQUEST_STATUSES,
  STATUSES,
  type AuthenticatedUser,
  type Permission,
} from "@/lib/api/types";

const userWith = (permissions: Permission[]): Pick<AuthenticatedUser, "permissions"> => ({
  permissions,
});

describe("auth role helpers", () => {
  it("exposes labels and metadata for every role and status", () => {
    for (const role of ROLES) {
      expect(ROLE_LABELS[role]).toBeTruthy();
      expect(ROLE_BADGE_CLASS[role]).toBeTruthy();
    }
    for (const role of REQUESTABLE_ROLES) {
      expect(REQUESTABLE_ROLE_OPTIONS.some((option) => option.value === role)).toBe(true);
    }
    expect(REQUESTABLE_ROLE_OPTIONS).toHaveLength(REQUESTABLE_ROLES.length);
    for (const status of STATUSES) {
      expect(ORDER_STATUS_LABELS[status]).toBeTruthy();
      expect(ORDER_STATUS_CLASS[status]).toBeTruthy();
    }
    for (const status of SERVICE_REQUEST_STATUSES) {
      expect(SERVICE_REQUEST_STATUS_LABELS[status]).toBeTruthy();
      expect(SERVICE_REQUEST_STATUS_CLASS[status]).toBeTruthy();
    }
    expect(ACCOUNT_REQUEST_STATUS_LABELS.pending).toBe("Pending");
    expect(Object.keys(PERMISSION_LABELS)).toHaveLength(16);
  });

  it("checks single and any permissions", () => {
    const user = userWith(["orders:read", "profile:manage"]);
    expect(hasPermission(user, "orders:read")).toBe(true);
    expect(hasPermission(user, "users:manage")).toBe(false);
    expect(hasAnyPermission(user, ["users:manage", "orders:read"])).toBe(true);
    expect(hasAnyPermission(user, ["users:manage", "account_requests:review"])).toBe(false);
    expect(hasAnyPermission(user, [])).toBe(false);
  });

  it("maps order update permissions to allowed statuses", () => {
    expect(allowedOrderStatuses(["orders:update"])).toEqual([...STATUSES]);
    expect(allowedOrderStatuses(["orders:update_production"])).toEqual([
      "design_approved",
      "in_production",
      "quality_check",
    ]);
    expect(allowedOrderStatuses(["orders:update_delivery"])).toEqual([
      "out_for_delivery",
      "delivered",
      "completed",
    ]);
    expect(allowedOrderStatuses(["orders:read"])).toEqual([]);
    // Admin permission takes precedence if multiple update permissions exist.
    expect(allowedOrderStatuses(["orders:update_production", "orders:update"])).toEqual([
      ...STATUSES,
    ]);
  });

  it("builds initials from names", () => {
    expect(roleInitials("Mona Hassan")).toBe("MH");
    expect(roleInitials("SuperAdmin")).toBe("SU");
    expect(roleInitials("   ")).toBe("ZA");
    expect(roleInitials("A")).toBe("A");
  });
});
