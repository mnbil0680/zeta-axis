import { describe, expect, it } from "vitest";
import {
  PERMISSIONS,
  REQUESTABLE_ROLES,
  ROLES,
  hasAnyPermission,
  hasPermission,
  isRequestableRole,
  permissionsForRole,
  type Permission,
  type Role,
} from "../../src/auth/permissions.js";

describe("auth permissions", () => {
  it("defines all seven roles and excludes SuperAdmin from requestable roles", () => {
    expect(ROLES).toEqual([
      "SuperAdmin",
      "Admin",
      "Moderator",
      "Supplier",
      "PrintVendor",
      "Delivery",
      "User",
    ]);
    expect(REQUESTABLE_ROLES).toEqual([
      "Admin",
      "Moderator",
      "Supplier",
      "PrintVendor",
      "Delivery",
      "User",
    ]);
    expect(REQUESTABLE_ROLES).not.toContain("SuperAdmin");
  });

  it("grants every permission to SuperAdmin", () => {
    expect(permissionsForRole("SuperAdmin")).toEqual([...PERMISSIONS]);
    for (const permission of PERMISSIONS) {
      expect(hasPermission("SuperAdmin", permission)).toBe(true);
    }
  });

  it("matches the role permission matrix", () => {
    const expected: Record<Exclude<Role, "SuperAdmin">, Permission[]> = {
      Admin: [
        "dashboard:view",
        "profile:manage",
        "catalog:manage",
        "orders:read",
        "orders:read_all",
        "orders:update",
        "service_requests:read",
        "service_requests:read_all",
        "service_requests:update",
      ],
      Moderator: [
        "dashboard:view",
        "profile:manage",
        "catalog:moderate",
        "orders:read",
        "orders:read_all",
        "service_requests:read",
        "service_requests:read_all",
        "service_requests:update",
      ],
      Supplier: ["dashboard:view", "profile:manage", "orders:read", "orders:read_all"],
      PrintVendor: [
        "dashboard:view",
        "profile:manage",
        "orders:read",
        "orders:read_all",
        "orders:update_production",
      ],
      Delivery: [
        "dashboard:view",
        "profile:manage",
        "orders:read",
        "orders:read_all",
        "orders:update_delivery",
      ],
      User: [
        "dashboard:view",
        "profile:manage",
        "orders:read",
        "orders:read_own",
        "service_requests:read",
        "service_requests:read_own",
      ],
    };

    for (const [role, permissions] of Object.entries(expected)) {
      expect(permissionsForRole(role as Role)).toEqual(permissions);
    }

    expect(hasPermission("Admin", "users:manage")).toBe(false);
    expect(hasPermission("Moderator", "service_requests:update")).toBe(true);
    expect(hasPermission("Moderator", "orders:update")).toBe(false);
    expect(hasPermission("Supplier", "orders:update_production")).toBe(false);
    expect(hasPermission("PrintVendor", "orders:update_production")).toBe(true);
    expect(hasPermission("Delivery", "orders:update_delivery")).toBe(true);
    expect(hasPermission("User", "orders:read_all")).toBe(false);
    expect(hasPermission("User", "orders:read_own")).toBe(true);
  });

  it("checks any-of permission sets and requestable roles", () => {
    expect(hasAnyPermission("Admin", ["users:manage", "catalog:manage"])).toBe(true);
    expect(hasAnyPermission("Supplier", ["users:manage", "catalog:manage"])).toBe(false);
    expect(hasAnyPermission("User", [])).toBe(false);

    expect(isRequestableRole("Supplier")).toBe(true);
    expect(isRequestableRole("SuperAdmin")).toBe(false);
    expect(isRequestableRole("Customer")).toBe(false);
    expect(isRequestableRole(null)).toBe(false);
    expect(isRequestableRole(42)).toBe(false);
  });

  it("returns fresh permission arrays that cannot mutate the role matrix", () => {
    const first = permissionsForRole("Admin");
    first.push("users:manage");
    expect(permissionsForRole("Admin")).not.toContain("users:manage");
  });
});
