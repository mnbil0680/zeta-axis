import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return {
    ...actual,
    createOrder: vi.fn(),
  };
});

import { submitOrder } from "@/app/checkout/actions";
import { ApiError, createOrder } from "@/lib/api/client";
import { redirect } from "next/navigation";

const submissionId = "123e4567-e89b-42d3-a456-426614174000";

function formData(overrides: Record<string, string> = {}): FormData {
  const values: Record<string, string> = {
    submissionId,
    name: "Test Shopper",
    phone: "01000000000",
    email: "shopper@example.com",
    governorate: "Cairo",
    city: "New Cairo",
    address: "12 Test Street, Building 4",
    notes: "",
    paymentMethod: "cod",
    honeypot: "",
    openedAt: String(Date.now() - 5000),
    items: JSON.stringify([
      { productId: "zx-hoodie-001", size: "L", color: "Black", qty: 1 },
    ]),
    ...overrides,
  };
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("submitOrder", () => {
  it("submits the parsed payload to the API and redirects with the returned token", async () => {
    vi.mocked(createOrder).mockResolvedValue({
      orderId: "ZA-7K2M9Q4T",
      token: "signed-token",
    });

    await expect(submitOrder(undefined, formData())).rejects.toThrow("NEXT_REDIRECT");

    expect(createOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        submissionId,
        name: "Test Shopper",
        items: [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 1 }],
      }),
    );
    expect(redirect).toHaveBeenCalledWith(
      "/order/confirmation/ZA-7K2M9Q4T?t=signed-token",
    );
  });

  it("returns a friendly error for malformed item JSON", async () => {
    const result = await submitOrder(undefined, formData({ items: "{bad-json" }));

    expect(result).toEqual({
      status: "error",
      message: "Your cart could not be read. Please refresh and try again.",
    });
    expect(createOrder).not.toHaveBeenCalled();
  });

  it("returns validation errors from the API", async () => {
    vi.mocked(createOrder).mockRejectedValue(
      new ApiError("Please check the highlighted fields and try again.", 400, {
        name: ["Please enter your full name"],
      }),
    );

    await expect(submitOrder(undefined, formData({ name: "A" }))).resolves.toEqual({
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: { name: ["Please enter your full name"] },
    });
  });

  it("returns API messages without field errors", async () => {
    vi.mocked(createOrder).mockRejectedValue(
      new ApiError("We could not place your order right now.", 500),
    );

    await expect(submitOrder(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "We could not place your order right now.",
    });
  });

  it("returns a generic error when the API is unreachable", async () => {
    vi.mocked(createOrder).mockRejectedValue(new Error("network down"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(submitOrder(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "We could not place your order right now. Please try again in a moment.",
    });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
