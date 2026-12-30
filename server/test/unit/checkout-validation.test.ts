import { describe, expect, it } from "vitest";
import {
  CheckoutItemSchema,
  CheckoutSchema,
  EG_MOBILE,
  fieldErrorsFrom,
} from "../../src/common/validation/checkout.js";

const submissionId = "123e4567-e89b-42d3-a456-426614174000";

function validCheckout(overrides: Record<string, unknown> = {}) {
  return {
    submissionId,
    name: "Test Shopper",
    phone: "01000000000",
    email: "shopper@example.com",
    governorate: "Cairo",
    city: "New Cairo",
    address: "12 Test Street, Building 4",
    notes: "Leave at reception",
    paymentMethod: "cod",
    honeypot: "",
    openedAt: "1767225600000",
    items: [
      {
        productId: "zx-hoodie-001",
        size: "L",
        color: "Black",
        qty: "2",
      },
    ],
    ...overrides,
  };
}

describe("EG_MOBILE", () => {
  it.each([
    "01000000000",
    "01100000000",
    "01200000000",
    "01500000000",
    "+201000000000",
    "201000000000",
  ])("accepts %s", (phone) => {
    expect(EG_MOBILE.test(phone)).toBe(true);
  });

  it.each([
    "01300000000",
    "0100000000",
    "010000000000",
    "not-a-phone",
    "02000000000",
  ])("rejects %s", (phone) => {
    expect(EG_MOBILE.test(phone)).toBe(false);
  });
});

describe("CheckoutItemSchema", () => {
  it("coerces quantity and defaults variants", () => {
    const parsed = CheckoutItemSchema.parse({
      productId: "zx-hoodie-001",
      qty: "3",
    });

    expect(parsed).toEqual({
      productId: "zx-hoodie-001",
      size: "",
      color: "",
      qty: 3,
    });
  });

  it("rejects out-of-range and fractional quantities", () => {
    expect(CheckoutItemSchema.safeParse({ productId: "x", qty: 0 }).success).toBe(false);
    expect(CheckoutItemSchema.safeParse({ productId: "x", qty: 21 }).success).toBe(false);
    expect(CheckoutItemSchema.safeParse({ productId: "x", qty: 1.5 }).success).toBe(false);
  });
});

describe("CheckoutSchema", () => {
  it("accepts a complete valid payload", () => {
    const result = CheckoutSchema.safeParse(validCheckout());

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("shopper@example.com");
      expect(result.data.items[0]?.qty).toBe(2);
      expect(result.data.openedAt).toBe(1767225600000);
    }
  });

  it("trims text fields", () => {
    const result = CheckoutSchema.parse(
      validCheckout({ name: "  Test Shopper  ", city: "  Cairo  " }),
    );

    expect(result.name).toBe("Test Shopper");
    expect(result.city).toBe("Cairo");
  });

  it("allows an empty optional email and notes", () => {
    const result = CheckoutSchema.safeParse(
      validCheckout({ email: "", notes: "" }),
    );

    expect(result.success).toBe(true);
  });

  it("rejects invalid field values", () => {
    const result = CheckoutSchema.safeParse(
      validCheckout({
        name: "A",
        phone: "01300000000",
        email: "nope",
        governorate: "C",
        city: "N",
        address: "short",
        notes: "x".repeat(501),
      }),
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = fieldErrorsFrom(result.error);
      expect(errors.name?.length).toBeGreaterThan(0);
      expect(errors.phone?.length).toBeGreaterThan(0);
      expect(errors.email?.length).toBeGreaterThan(0);
      expect(errors.governorate?.length).toBeGreaterThan(0);
      expect(errors.city?.length).toBeGreaterThan(0);
      expect(errors.address?.length).toBeGreaterThan(0);
      expect(errors.notes?.length).toBeGreaterThan(0);
    }
  });

  it("requires at least one item and caps the cart at 30 lines", () => {
    expect(CheckoutSchema.safeParse(validCheckout({ items: [] })).success).toBe(false);

    const tooMany = Array.from({ length: 31 }, (_, index) => ({
      productId: `product-${index}`,
      size: "",
      color: "",
      qty: 1,
    }));
    expect(CheckoutSchema.safeParse(validCheckout({ items: tooMany })).success).toBe(false);
  });

  it("rejects non-COD payment and a filled honeypot", () => {
    expect(
      CheckoutSchema.safeParse(validCheckout({ paymentMethod: "card" })).success,
    ).toBe(false);
    expect(
      CheckoutSchema.safeParse(validCheckout({ honeypot: "bot" })).success,
    ).toBe(false);
  });

  it("requires a UUID submission ID", () => {
    expect(
      CheckoutSchema.safeParse(validCheckout({ submissionId: "not-a-uuid" })).success,
    ).toBe(false);
  });
});
