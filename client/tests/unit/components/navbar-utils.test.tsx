import { describe, expect, it } from "vitest";
import { actionButtonClass, cn, isActive } from "@/components/layout/navbar/utils";

describe("navbar utils", () => {
  it("joins truthy classes", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("marks exact and nested routes active", () => {
    expect(isActive("/", "/")).toBe(true);
    expect(isActive("/store", "/")).toBe(false);
    expect(isActive("/store", "/store")).toBe(true);
    expect(isActive("/store/apparel", "/store")).toBe(true);
    expect(isActive("/services/printing", "/services")).toBe(true);
    expect(isActive("/shops", "/store")).toBe(false);
  });

  it("provides the shared action button class", () => {
    expect(actionButtonClass).toContain("relative grid size-9");
    expect(actionButtonClass).toContain("focus-visible:ring-2");
  });
});
