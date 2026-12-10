import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Catalog, Product } from "@/lib/data/types";
import { orderIdFromSubmission } from "@/lib/domain/ids";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

vi.mock("@/lib/data/catalog", () => ({
  getCatalog: vi.fn(),
}));

vi.mock("@/lib/data/orders", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/data/orders")>();
  return {
    ...actual,
    orderRepository: {
      exists: vi.fn(),
      create: vi.fn(),
      findForTracking: vi.fn(),
    },
  };
});

vi.mock("@/lib/domain/tokens", () => ({
  signOrderToken: vi.fn(() => "signed-token"),
}));

import { submitOrder } from "@/app/checkout/actions";
import { getCatalog } from "@/lib/data/catalog";
import { orderRepository } from "@/lib/data/orders";
import { redirect } from "next/navigation";
import { signOrderToken } from "@/lib/domain/tokens";

const submissionId = "123e4567-e89b-42d3-a456-426614174000";

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "zx-hoodie-001",
    slug: "zetaaxis-signature-hoodie",
    name: "ZetaAxis Signature Hoodie",
    subtitle: "Hoodie",
    description: "Hoodie",
    categoryId: "apparel",
    shopId: "zetaaxis",
    shopName: "ZetaAxis",
    designType: "originals",
    price: 620,
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Black", hex: "#000" },
      { name: "White", hex: "#fff" },
    ],
    images: ["/hero/hoodie.jpg"],
    stockStatus: "in_stock",
    isCustomizable: true,
    isFeatured: true,
    isActive: true,
    tags: [],
    createdAt: "2026-01-01",
    ...overrides,
  };
}

function catalog(overrides: Partial<Catalog> = {}): Catalog {
  return {
    products: [product()],
    categories: [],
    services: [],
    shipping: [{ governorate: "Cairo", fee: 45, etaMinDays: 1, etaMaxDays: 2 }],
    settings: {
      supportPhone: "01000000000",
      supportWhatsapp: "01000000000",
      supportEmail: "support@example.com",
      freeShippingThreshold: 1000,
    },
    ...overrides,
  };
}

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
  vi.mocked(getCatalog).mockResolvedValue(catalog());
  vi.mocked(orderRepository.exists).mockResolvedValue(false);
  vi.mocked(orderRepository.create).mockResolvedValue(undefined);
  vi.mocked(signOrderToken).mockReturnValue("signed-token");
});

describe("submitOrder", () => {
  it("creates an order and redirects to its signed confirmation page", async () => {
    await expect(submitOrder(undefined, formData())).rejects.toThrow("NEXT_REDIRECT");

    const orderId = orderIdFromSubmission(submissionId);
    expect(orderRepository.exists).toHaveBeenCalledWith(orderId);
    expect(orderRepository.create).toHaveBeenCalledTimes(1);
    const created = vi.mocked(orderRepository.create).mock.calls[0]?.[0];
    expect(created).toMatchObject({
      orderId,
      orderType: "custom",
      subtotal: 620,
      shipping: 45,
      total: 665,
      paymentMethod: "cod",
      customer: { name: "Test Shopper", phone: "01000000000" },
    });
    expect(redirect).toHaveBeenCalledWith(
      `/order/confirmation/${orderId}?t=signed-token`,
    );
  });

  it("uses ready-made order type when nothing is customisable", async () => {
    vi.mocked(getCatalog).mockResolvedValue(
      catalog({ products: [product({ isCustomizable: false })] }),
    );

    await expect(submitOrder(undefined, formData())).rejects.toThrow("NEXT_REDIRECT");

    expect(vi.mocked(orderRepository.create).mock.calls[0]?.[0].orderType).toBe(
      "ready_made",
    );
  });

  it("does not create a duplicate when the order already exists", async () => {
    vi.mocked(orderRepository.exists).mockResolvedValue(true);

    await expect(submitOrder(undefined, formData())).rejects.toThrow("NEXT_REDIRECT");

    expect(orderRepository.create).not.toHaveBeenCalled();
    expect(redirect).toHaveBeenCalled();
  });

  it("applies free shipping at the threshold", async () => {
    const data = formData({
      items: JSON.stringify([
        { productId: "zx-hoodie-001", size: "L", color: "Black", qty: 2 },
      ]),
    });

    await expect(submitOrder(undefined, data)).rejects.toThrow("NEXT_REDIRECT");

    expect(vi.mocked(orderRepository.create).mock.calls[0]?.[0]).toMatchObject({
      subtotal: 1240,
      shipping: 0,
      total: 1240,
    });
  });

  it("returns a field error for invalid details", async () => {
    const result = await submitOrder(undefined, formData({ name: "A" }));

    expect(result?.status).toBe("error");
    if (result?.status === "error") {
      expect(result.message).toContain("highlighted fields");
      expect(result.fieldErrors?.name?.length).toBeGreaterThan(0);
    }
    expect(orderRepository.create).not.toHaveBeenCalled();
  });

  it("returns a friendly error for malformed item JSON", async () => {
    const result = await submitOrder(undefined, formData({ items: "{bad-json" }));

    expect(result).toEqual({
      status: "error",
      message: "Your cart could not be read. Please refresh and try again.",
    });
  });

  it("returns a friendly error for an empty cart", async () => {
    const result = await submitOrder(undefined, formData({ items: "[]" }));

    expect(result?.status).toBe("error");
    if (result?.status === "error") {
      expect(result.fieldErrors?.items?.length).toBeGreaterThan(0);
    }
  });

  it("enforces the review window", async () => {
    const result = await submitOrder(
      undefined,
      formData({ openedAt: String(Date.now() - 500) }),
    );

    expect(result).toEqual({
      status: "error",
      message: "Please take a moment to review your order, then try again.",
    });
  });

  it("returns catalogue errors for unavailable items and shipping", async () => {
    const unavailable = await submitOrder(
      undefined,
      formData({
        items: JSON.stringify([
          { productId: "missing", size: "", color: "", qty: 1 },
        ]),
      }),
    );
    expect(unavailable?.status).toBe("error");

    vi.mocked(getCatalog).mockResolvedValue(catalog({ products: [product({ stockStatus: "out" })] }));
    const out = await submitOrder(undefined, formData());
    expect(out?.status).toBe("error");
    if (out?.status === "error") expect(out.message).toContain("no longer available");

    vi.mocked(getCatalog).mockResolvedValue(catalog());
    const noShipping = await submitOrder(
      undefined,
      formData({ governorate: "Atlantis" }),
    );
    expect(noShipping?.status).toBe("error");
    if (noShipping?.status === "error") expect(noShipping.message).toContain("governorate");
  });

  it("returns a generic error when the repository fails", async () => {
    vi.mocked(orderRepository.create).mockRejectedValue(new Error("disk full"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const result = await submitOrder(undefined, formData());

    expect(result).toEqual({
      status: "error",
      message: "We could not place your order right now. Please try again in a moment.",
    });
    expect(consoleError).toHaveBeenCalled();
  });
});
