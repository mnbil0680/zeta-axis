import { afterEach, describe, expect, it, vi } from "vitest";
import { signOrderToken, verifyOrderToken } from "../../src/orders/tokens.js";

const orderId = "ZA-7K2M9Q4T";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("order tokens", () => {
  it("produces a short URL-safe signature", () => {
    const token = signOrderToken(orderId);

    expect(token).toHaveLength(22);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("is deterministic for the same order and secret", () => {
    vi.stubEnv("ORDER_TOKEN_SECRET", "test-secret");
    expect(signOrderToken(orderId)).toBe(signOrderToken(orderId));
  });

  it("verifies a matching token", () => {
    expect(verifyOrderToken(orderId, signOrderToken(orderId))).toBe(true);
  });

  it("rejects missing, malformed, and tampered tokens", () => {
    const token = signOrderToken(orderId);

    expect(verifyOrderToken(orderId, undefined)).toBe(false);
    expect(verifyOrderToken(orderId, "")).toBe(false);
    expect(verifyOrderToken(orderId, `${token.slice(0, -1)}x`)).toBe(false);
    expect(verifyOrderToken("ZA-00000000", token)).toBe(false);
  });

  it("changes when the secret changes", () => {
    vi.stubEnv("ORDER_TOKEN_SECRET", "first-secret");
    const first = signOrderToken(orderId);

    vi.stubEnv("ORDER_TOKEN_SECRET", "second-secret");
    const second = signOrderToken(orderId);

    expect(first).not.toBe(second);
    expect(verifyOrderToken(orderId, first)).toBe(false);
  });
});
