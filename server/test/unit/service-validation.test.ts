import { describe, expect, it } from "vitest";
import { ServiceRequestSchema } from "../../src/common/validation/service.js";

const submissionId = "123e4567-e89b-42d3-a456-426614174000";

function validRequest(overrides: Record<string, unknown> = {}) {
  return {
    submissionId,
    serviceId: "printing",
    requestType: "service",
    name: "Test Customer",
    phone: "01000000000",
    email: "customer@example.com",
    quantity: "25",
    description: "Twenty five shirts with a two colour front print.",
    honeypot: "",
    openedAt: "1767225600000",
    ...overrides,
  };
}

describe("ServiceRequestSchema", () => {
  it("accepts a valid request and coerces quantity", () => {
    const parsed = ServiceRequestSchema.parse(validRequest());

    expect(parsed.quantity).toBe(25);
    expect(parsed.requestType).toBe("service");
    expect(parsed.email).toBe("customer@example.com");
  });

  it("defaults request type to service", () => {
    const parsed = ServiceRequestSchema.parse(validRequest({ requestType: undefined }));
    expect(parsed.requestType).toBe("service");
  });

  it("allows a custom order request type", () => {
    expect(
      ServiceRequestSchema.safeParse(validRequest({ requestType: "custom_order" })).success,
    ).toBe(true);
  });

  it("allows quantity to be omitted, blank, and empty email", () => {
    for (const quantity of [undefined, ""]) {
      const parsed = ServiceRequestSchema.parse(validRequest({ quantity, email: "" }));

      expect(parsed.quantity).toBeUndefined();
      expect(parsed.email).toBe("");
    }
  });

  it("rejects short descriptions and invalid quantity", () => {
    expect(
      ServiceRequestSchema.safeParse(validRequest({ description: "too short" })).success,
    ).toBe(false);
    expect(ServiceRequestSchema.safeParse(validRequest({ quantity: 0 })).success).toBe(
      false,
    );
    expect(
      ServiceRequestSchema.safeParse(validRequest({ quantity: 100001 })).success,
    ).toBe(false);
  });

  it("rejects invalid contact details and a filled honeypot", () => {
    expect(
      ServiceRequestSchema.safeParse(validRequest({ phone: "123" })).success,
    ).toBe(false);
    expect(
      ServiceRequestSchema.safeParse(validRequest({ email: "nope" })).success,
    ).toBe(false);
    expect(
      ServiceRequestSchema.safeParse(validRequest({ honeypot: "bot" })).success,
    ).toBe(false);
  });

  it("rejects an invalid request type", () => {
    expect(
      ServiceRequestSchema.safeParse(validRequest({ requestType: "other" })).success,
    ).toBe(false);
  });
});
