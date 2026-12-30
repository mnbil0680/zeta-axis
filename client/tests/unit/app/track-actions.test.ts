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
    lookupOrder: vi.fn(),
  };
});

import { lookupOrder as lookupOrderAction } from "@/app/track/actions";
import { ApiError, lookupOrder } from "@/lib/api/client";
import { redirect } from "next/navigation";

function formData(overrides: Record<string, string> = {}): FormData {
  const values = {
    orderId: "ZA-7K2M9Q4T",
    phone: "01000000000",
    ...overrides,
  };
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("lookupOrder action", () => {
  it("submits the lookup and redirects to tracking with the returned token", async () => {
    vi.mocked(lookupOrder).mockResolvedValue({
      orderId: "ZA-7K2M9Q4T",
      token: "signed-token",
    });

    await expect(lookupOrderAction(undefined, formData())).rejects.toThrow("NEXT_REDIRECT");

    expect(lookupOrder).toHaveBeenCalledWith({
      orderId: "ZA-7K2M9Q4T",
      phone: "01000000000",
    });
    expect(redirect).toHaveBeenCalledWith("/track/ZA-7K2M9Q4T?t=signed-token");
  });

  it("returns API error messages", async () => {
    vi.mocked(lookupOrder).mockRejectedValue(
      new ApiError("We could not find an order with those details.", 404),
    );

    await expect(lookupOrderAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "We could not find an order with those details.",
    });
  });

  it("returns a generic error when the API is unreachable", async () => {
    vi.mocked(lookupOrder).mockRejectedValue(new Error("network down"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(lookupOrderAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "We could not look up your order right now. Please try again in a moment.",
    });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
