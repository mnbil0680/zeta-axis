import { describe, expect, it } from "vitest";
import {
  getCatalog,
  getCategories,
  getCategoryBySlug,
  getFeaturedProducts,
  getProductBySlug,
  getProducts,
  getRelatedProducts,
  getServiceBySlug,
  getServices,
  getShippingRate,
  getShippingRates,
  getSiteSettings,
  searchProducts,
} from "@/lib/data/catalog";

describe("catalogue reads", () => {
  it("returns active products, categories, and services", async () => {
    const catalog = await getCatalog();

    expect(catalog.products.length).toBeGreaterThan(0);
    expect(catalog.products.every((product) => product.isActive)).toBe(true);
    expect(catalog.categories.every((category) => category.isActive)).toBe(true);
    expect(catalog.services.every((service) => service.isActive)).toBe(true);
    expect(catalog.shipping.length).toBeGreaterThan(0);
    expect(catalog.settings.freeShippingThreshold).toBeGreaterThan(0);
  });

  it("finds products by slug and returns null for unknown slugs", async () => {
    expect((await getProductBySlug("zetaaxis-signature-hoodie"))?.name).toBe(
      "ZetaAxis Signature Hoodie",
    );
    expect(await getProductBySlug("not-a-product")).toBeNull();
  });

  it("limits featured products and keeps them featured", async () => {
    const featured = await getFeaturedProducts(3);

    expect(featured).toHaveLength(3);
    expect(featured.every((product) => product.isFeatured)).toBe(true);
  });

  it("returns related products without the source product", async () => {
    const product = await getProductBySlug("zetaaxis-signature-hoodie");
    if (!product) throw new Error("Fixture product missing");

    const related = await getRelatedProducts(product, 4);

    expect(related).toHaveLength(4);
    expect(related.every((candidate) => candidate.id !== product.id)).toBe(true);
    expect(related[0]?.categoryId).toBe(product.categoryId);
  });

  it("finds categories and services by slug", async () => {
    expect((await getCategoryBySlug("apparel"))?.name).toBe("Apparel");
    expect(await getCategoryBySlug("not-a-category")).toBeNull();
    expect((await getServiceBySlug("printing"))?.name).toBe("Screen & DTG Printing");
    expect(await getServiceBySlug("not-a-service")).toBeNull();
  });

  it("returns shipping rates and settings", async () => {
    expect((await getShippingRate("Cairo"))?.fee).toBeGreaterThanOrEqual(0);
    expect(await getShippingRate("Atlantis")).toBeNull();
    expect((await getShippingRates()).length).toBeGreaterThan(10);
    expect((await getSiteSettings()).supportEmail).toContain("@");
  });

  it("returns the complete active catalogue through each getter", async () => {
    expect((await getProducts()).length).toBe((await getCatalog()).products.length);
    expect((await getCategories()).length).toBe((await getCatalog()).categories.length);
    expect((await getServices()).length).toBe((await getCatalog()).services.length);
  });
});

describe("searchProducts", () => {
  it("matches product names, tags, categories, and design types case-insensitively", async () => {
    const hoodie = await searchProducts("HOODIE");
    expect(hoodie.some((product) => product.slug === "zetaaxis-signature-hoodie")).toBe(true);

    const apparel = await searchProducts("apparel");
    expect(apparel.length).toBeGreaterThan(0);
    expect(apparel.every((product) => product.categoryId === "apparel")).toBe(true);

    const limited = await searchProducts("limited");
    expect(limited.length).toBeGreaterThan(0);
    expect(limited.some((product) => product.designType === "limited")).toBe(true);
  });

  it("requires every token to match", async () => {
    const matches = await searchProducts("cotton hoodie");
    expect(matches.some((product) => product.slug === "zetaaxis-signature-hoodie")).toBe(true);

    expect(await searchProducts("hoodie something-that-does-not-exist")).toEqual([]);
  });

  it("returns an empty list for blank queries and unknown terms", async () => {
    expect(await searchProducts("")).toEqual([]);
    expect(await searchProducts("   ")).toEqual([]);
    expect(await searchProducts("zzzz-no-match")).toEqual([]);
  });
});
