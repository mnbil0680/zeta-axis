import { createHmac, timingSafeEqual } from "node:crypto";

const DEV_SECRET = "dev-only-zetaaxis-order-token-secret-change-me";

function secret(): string {
  return process.env.ORDER_TOKEN_SECRET ?? DEV_SECRET;
}

/** Short, URL-safe HMAC used to authorise order confirmation/tracking pages. */
export function signOrderToken(orderId: string): string {
  return createHmac("sha256", secret()).update(orderId).digest("base64url").slice(0, 22);
}

export function verifyOrderToken(orderId: string, token: string | undefined): boolean {
  if (!token) return false;
  const expected = Buffer.from(signOrderToken(orderId));
  const received = Buffer.from(token);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
