import { describe, expect, it } from "vitest";
import {
  generateTemporaryPassword,
  hashPassword,
  verifyPassword,
} from "../../src/auth/password.js";

describe("password utilities", () => {
  it("hashes with scrypt and verifies the original password", async () => {
    const hash = await hashPassword("StrongPass123");

    expect(hash).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    await expect(verifyPassword("StrongPass123", hash)).resolves.toBe(true);
    await expect(verifyPassword("WrongPass123", hash)).resolves.toBe(false);
  });

  it("produces a different salt each time", async () => {
    const first = await hashPassword("StrongPass123");
    const second = await hashPassword("StrongPass123");

    expect(first).not.toBe(second);
    await expect(verifyPassword("StrongPass123", first)).resolves.toBe(true);
    await expect(verifyPassword("StrongPass123", second)).resolves.toBe(true);
  });

  it("rejects malformed stored hashes", async () => {
    await expect(verifyPassword("StrongPass123", "plain-text")).resolves.toBe(false);
    await expect(verifyPassword("StrongPass123", "bcrypt$salt$hash")).resolves.toBe(false);
    await expect(verifyPassword("StrongPass123", "scrypt$salt$")).resolves.toBe(false);
    await expect(verifyPassword("StrongPass123", "scrypt$salt$abcd")).resolves.toBe(false);
  });

  it("generates readable temporary passwords with the expected shape", () => {
    const password = generateTemporaryPassword();

    expect(password).toMatch(/^Za-[0-9a-f]{10}-A1!$/);
    expect(password).not.toBe(generateTemporaryPassword());
  });
});
