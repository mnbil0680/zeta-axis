import { describe, expect, it } from "vitest";
import { OrderLookupSchema } from "../../src/common/validation/lookup.js";

describe("OrderLookupSchema", () => {
  it("trims and uppercases order IDs", () => {
    const parsed = OrderLookupSchema.parse({
      orderId: "  za-7k2m9q4t ",
      phone: "01000000000",
    });

    expect(parsed.orderId).toBe("ZA-7K2M9Q4T");
    expect(parsed.phone).toBe("01000000000");
  });

  it("accepts international phone formats", () => {
    expect(
      OrderLookupSchema.safeParse({
        orderId: "ZA-7K2M9Q4T",
        phone: "+201000000000",
      }).success,
    ).toBe(true);
  });

  it.each([
    "ZA-7K2M9Q4",
    "ZA-7K2M9Q4TT",
    "AB-7K2M9Q4T",
    "ZA-ILOU0000",
    "",
  ])("rejects invalid order ID %s", (orderId) => {
    expect(OrderLookupSchema.safeParse({ orderId, phone: "01000000000" }).success).toBe(
      false,
    );
  });

  it("rejects an invalid phone", () => {
    const result = OrderLookupSchema.safeParse({
      orderId: "ZA-7K2M9Q4T",
      phone: "123",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain("mobile number");
    }
  });
});
