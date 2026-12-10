import { describe, expect, it } from "vitest";
import {
  cn,
  formatDate,
  formatDateTime,
  formatPrice,
  maskPhone,
  normalisePhone,
  parsePrice,
  pluralise,
} from "@/lib/utils";

describe("cn", () => {
  it("joins truthy class names and drops empty values", () => {
    expect(cn("a", false, null, undefined, "", "b")).toBe("a b");
  });
});

describe("formatPrice", () => {
  it("rounds to whole Egyptian pounds", () => {
    expect(formatPrice(620)).toBe("EGP 620");
    expect(formatPrice(620.6)).toBe("EGP 621");
    expect(formatPrice(0)).toBe("EGP 0");
  });

  it("adds thousands separators", () => {
    expect(formatPrice(12345)).toBe("EGP 12,345");
  });
});

describe("parsePrice", () => {
  it("extracts numbers from formatted prices", () => {
    expect(parsePrice("EGP 1,200")).toBe(1200);
    expect(parsePrice("620")).toBe(620);
    expect(parsePrice("0.5")).toBe(0.5);
  });

  it("returns null for missing or unparseable values", () => {
    expect(parsePrice(undefined)).toBeNull();
    expect(parsePrice(null)).toBeNull();
    expect(parsePrice("")).toBeNull();
    expect(parsePrice("free delivery")).toBeNull();
    expect(parsePrice("1.2.3")).toBeNull();
  });
});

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

describe("maskPhone", () => {
  it("shows only the last four digits", () => {
    expect(maskPhone("+201234567890")).toBe("•••• 7890");
    expect(maskPhone("01000000000")).toBe("•••• 0000");
  });

  it("uses a full mask for short numbers", () => {
    expect(maskPhone("123")).toBe("••••");
    expect(maskPhone("")).toBe("••••");
  });
});

describe("date formatting", () => {
  it("formats valid dates and returns empty strings for invalid input", () => {
    expect(formatDate("2026-01-05")).toContain("2026");
    expect(formatDate(new Date("2026-01-05T12:00:00Z"))).toContain("2026");
    expect(formatDate(undefined)).toBe("");
    expect(formatDate(null)).toBe("");
    expect(formatDate("not-a-date")).toBe("");
  });

  it("includes time for date-time values", () => {
    expect(formatDateTime("2026-01-05T12:30:00Z")).toMatch(/2026/);
    expect(formatDateTime("not-a-date")).toBe("");
  });
});

describe("pluralise", () => {
  it("switches between singular and plural", () => {
    expect(pluralise(0, "product")).toBe("0 products");
    expect(pluralise(1, "product")).toBe("1 product");
    expect(pluralise(2, "product")).toBe("2 products");
    expect(pluralise(2, "child", "children")).toBe("2 children");
  });
});
