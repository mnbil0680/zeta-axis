import { describe, expect, it } from "vitest";
import { normalisePhone } from "../../src/common/phone.js";

describe("normalisePhone", () => {
  it("normalises Egyptian local and international formats", () => {
    expect(normalisePhone("01000000000")).toBe("+201000000000");
    expect(normalisePhone("010 0000 0000")).toBe("+201000000000");
    expect(normalisePhone("+20 100 000 0000")).toBe("+201000000000");
    expect(normalisePhone("201000000000")).toBe("+201000000000");
  });

  it("keeps numbers that do not match a known prefix", () => {
    expect(normalisePhone("1000000000")).toBe("1000000000");
  });
});
