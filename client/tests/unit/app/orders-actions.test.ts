import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...actual, updateOrderStatus: vi.fn() };
});
vi.mock("@/lib/auth/session", () => ({
  getAuthenticatedSession: vi.fn(),
}));

import { updateOrderStatusAction } from "@/app/dashboard/orders/actions";
import { revalidatePath } from "next/cache";
import { ApiError, updateOrderStatus } from "@/lib/api/client";
import { getAuthenticatedSession } from "@/lib/auth/session";
import type { AuthenticatedUser, TrackedOrder } from "@/lib/api/types";

const printVendor: AuthenticatedUser = {
  id: "usr_print",
  name: "Print Vendor",
  email: "print@zetaaxis.com",
  role: "PrintVendor",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  permissions: ["orders:read", "orders:read_all", "orders:update_production"],
};

const order: TrackedOrder = {
  orderId: "ZA-123",
  submissionId: "sub-1",
  createdAt: "2026-01-01T00:00:00.000Z",
  orderType: "ready_made",
  customer: { name: "Customer", phone: "01000000000" },
  address: { governorate: "Cairo", city: "New Cairo", line: "1 Street" },
  paymentMethod: "cod",
  lines: [],
  subtotal: 100,
  shipping: 20,
  total: 120,
  itemsSummary: "1× Hoodie",
  etaDate: "2026-01-05T00:00:00.000Z",
  status: "in_production",
  timestamps: {},
};

function formData(orderId: string, status: string): FormData {
  const data = new FormData();
  data.set("orderId", orderId);
  data.set("status", status);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateOrderStatusAction", () => {
  it("requires a session and order update permission", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue(null);
    await expect(updateOrderStatusAction(undefined, formData("ZA-123", "in_production"))).resolves.toEqual({
      status: "error",
      message: "Your session has expired. Please sign in again.",
    });

    vi.mocked(getAuthenticatedSession).mockResolvedValue({
      token: "jwt",
      user: { ...printVendor, role: "User", permissions: ["orders:read"] },
    });
    await expect(updateOrderStatusAction(undefined, formData("ZA-123", "in_production"))).resolves.toEqual({
      status: "error",
      message: "Your role cannot update order statuses.",
    });
  });

  it("validates the order and status fields", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: printVendor });
    await expect(updateOrderStatusAction(undefined, formData("", "in_production"))).resolves.toEqual({
      status: "error",
      message: "Choose a status before updating the order.",
    });
    await expect(updateOrderStatusAction(undefined, formData("ZA-123", ""))).resolves.toEqual({
      status: "error",
      message: "Choose a status before updating the order.",
    });
  });

  it("updates the status and revalidates pages", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: printVendor });
    vi.mocked(updateOrderStatus).mockResolvedValue(order);

    await expect(
      updateOrderStatusAction(undefined, formData("ZA-123", "in_production")),
    ).resolves.toEqual({
      status: "success",
      message: "Order ZA-123 moved to in production.",
    });
    expect(updateOrderStatus).toHaveBeenCalledWith("ZA-123", "in_production", "jwt");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/orders");
  });

  it("maps API and unexpected failures", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: printVendor });
    vi.mocked(updateOrderStatus).mockRejectedValueOnce(new ApiError("Invalid status", 400));
    await expect(updateOrderStatusAction(undefined, formData("ZA-123", "bad"))).resolves.toEqual({
      status: "error",
      message: "Invalid status",
    });

    vi.mocked(updateOrderStatus).mockRejectedValueOnce(new Error("network"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(updateOrderStatusAction(undefined, formData("ZA-123", "in_production"))).resolves.toEqual({
      status: "error",
      message: "We could not update this order right now. Please try again.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
