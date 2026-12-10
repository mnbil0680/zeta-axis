import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

vi.mock("@/lib/data/orders", () => ({
  orderRepository: {
    exists: vi.fn(),
    create: vi.fn(),
    findForTracking: vi.fn(),
  },
}));

vi.mock("@/lib/domain/tokens", () => ({
  signOrderToken: vi.fn(() => "signed-token"),
}));

import { lookupOrder } from "@/app/track/actions";
import { orderRepository } from "@/lib/data/orders";
import { redirect } from "next/navigation";
import { signOrderToken } from "@/lib/domain/tokens";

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
  vi.mocked(orderRepository.findForTracking).mockResolvedValue(null);
  vi.mocked(signOrderToken).mockReturnValue("signed-token");
});

describe("lookupOrder", () => {
  it("redirects to tracking when order and phone match", async () => {
    vi.mocked(orderRepository.findForTracking).mockResolvedValue({
      orderId: "ZA-7K2M9Q4T",
      customer: { name: "Demo", phone: "+201000000000" },
    } as never);

    await expect(lookupOrder(undefined, formData())).rejects.toThrow("NEXT_REDIRECT");

    expect(orderRepository.findForTracking).toHaveBeenCalledWith("ZA-7K2M9Q4T");
    expect(signOrderToken).toHaveBeenCalledWith("ZA-7K2M9Q4T");
    expect(redirect).toHaveBeenCalledWith("/track/ZA-7K2M9Q4T?t=signed-token");
  });

  it("normalises the phone before comparing", async () => {
    vi.mocked(orderRepository.findForTracking).mockResolvedValue({
      orderId: "ZA-7K2M9Q4T",
      customer: { name: "Demo", phone: "+201000000000" },
    } as never);

    await expect(
      lookupOrder(undefined, formData({ phone: "201000000000" })),
    ).rejects.toThrow("NEXT_REDIRECT");
  });

  it("returns the first validation error", async () => {
    const result = await lookupOrder(
      undefined,
      formData({ orderId: "bad-id", phone: "123" }),
    );

    expect(result?.status).toBe("error");
    if (result?.status === "error") {
      expect(result.message).toContain("valid order ID");
    }
    expect(orderRepository.findForTracking).not.toHaveBeenCalled();
  });

  it("rejects unknown orders and mismatched phone numbers", async () => {
    const unknown = await lookupOrder(undefined, formData());
    expect(unknown?.status).toBe("error");
    if (unknown?.status === "error") expect(unknown.message).toContain("could not find");

    vi.mocked(orderRepository.findForTracking).mockResolvedValue({
      orderId: "ZA-7K2M9Q4T",
      customer: { name: "Demo", phone: "+201111111111" },
    } as never);
    const mismatch = await lookupOrder(undefined, formData());
    expect(mismatch?.status).toBe("error");
    expect(redirect).not.toHaveBeenCalled();
  });
});
