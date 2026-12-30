import { beforeEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getCatalog } from "@/lib/api/client";
import { categories, products } from "../../fixtures";

vi.mock("@/lib/api/client", () => ({
  getCatalog: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getCatalog).mockResolvedValue({
    products,
    categories,
    services: [
      {
        id: "printing",
        slug: "printing",
        name: "Screen & DTG Printing",
        summary: "Printing",
        description: "Printing service",
        startingPrice: 150,
        leadTimeDays: 4,
        features: ["Screen printing"],
        isActive: true,
      },
    ],
    shipping: [{ governorate: "Cairo", fee: 45, etaMinDays: 1, etaMaxDays: 2 }],
    settings: {
      supportPhone: "+20 100 000 0000",
      supportWhatsapp: "+20 100 000 0000",
      supportEmail: "hello@zetaaxis.example",
      freeShippingThreshold: 1500,
    },
  });
});

describe("sitemap", () => {
  it("includes static, product, and service routes", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain("http://localhost:3000");
    expect(urls).toContain("http://localhost:3000/store");
    expect(urls).toContain("http://localhost:3000/services");
    expect(urls).toContain("http://localhost:3000/products/zetaaxis-signature-hoodie");
    expect(urls).toContain("http://localhost:3000/services/printing");
    expect(urls.every((url) => url.startsWith("http://localhost:3000"))).toBe(true);
  });

  it("assigns sensible priorities and change frequencies", async () => {
    const entries = await sitemap();
    const home = entries.find((entry) => entry.url === "http://localhost:3000");
    const product = entries.find((entry) =>
      entry.url.includes("/products/zetaaxis-signature-hoodie"),
    );

    expect(home?.priority).toBe(1);
    expect(home?.changeFrequency).toBe("weekly");
    expect(product?.priority).toBe(0.8);
  });
});

describe("robots", () => {
  it("allows public pages and blocks private order routes", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;

    expect(rules?.userAgent).toBe("*");
    expect(rules?.allow).toBe("/");
    expect(rules?.disallow).toEqual(["/order/", "/track/", "/checkout", "/cart"]);
    expect(result.sitemap).toBe("http://localhost:3000/sitemap.xml");
  });
});
