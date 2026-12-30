import { describe, expect, it } from "vitest";
import { CatalogService } from "../../src/catalog/catalog.service.js";

const service = new CatalogService();

describe("catalogue reads", () => {
  it("returns active products, categories, and services", async () => {
    const catalog = await service.getCatalog();

    expect(catalog.products.length).toBeGreaterThan(0);
    expect(catalog.products.every((product) => product.isActive)).toBe(true);
    expect(catalog.categories.every((category) => category.isActive)).toBe(true);
    expect(catalog.services.every((service) => service.isActive)).toBe(true);
    expect(catalog.shipping.length).toBeGreaterThan(0);
    expect(catalog.settings.freeShippingThreshold).toBeGreaterThan(0);
  });

  it("finds products by slug and returns null for unknown slugs", async () => {
    expect((await service.getProductBySlug("zetaaxis-signature-hoodie"))?.name).toBe(
      "ZetaAxis Signature Hoodie",
    );
    expect(await service.getProductBySlug("not-a-product")).toBeNull();
  });

  it("limits featured products and keeps them featured", async () => {
    const featured = await service.getFeaturedProducts(3);

    expect(featured).toHaveLength(3);
    expect(featured.every((product) => product.isFeatured)).toBe(true);
  });

  it("returns related products without the source product", async () => {
    const product = await service.getProductBySlug("zetaaxis-signature-hoodie");
    if (!product) throw new Error("Fixture product missing");

    const related = await service.getRelatedProducts(product, 4);

    expect(related).toHaveLength(4);
    expect(related.every((candidate) => candidate.id !== product.id)).toBe(true);
    expect(related[0]?.categoryId).toBe(product.categoryId);
  });

  it("finds categories and services by slug", async () => {
    expect((await service.getCategoryBySlug("apparel"))?.name).toBe("Apparel");
    expect(await service.getCategoryBySlug("not-a-category")).toBeNull();
    expect((await service.getServiceBySlug("printing"))?.name).toBe("Screen & DTG Printing");
    expect(await service.getServiceBySlug("not-a-service")).toBeNull();
  });

  it("returns shipping rates and settings", async () => {
    expect((await service.getShippingRate("Cairo"))?.fee).toBeGreaterThanOrEqual(0);
    expect(await service.getShippingRate("Atlantis")).toBeNull();
    expect((await service.getShippingRates()).length).toBeGreaterThan(10);
    expect((await service.getSiteSettings()).supportEmail).toContain("@");
  });

  it("returns the complete active catalogue through each getter", async () => {
    expect((await service.getProducts()).length).toBe((await service.getCatalog()).products.length);
    expect((await service.getCategories()).length).toBe((await service.getCatalog()).categories.length);
    expect((await service.getServices()).length).toBe((await service.getCatalog()).services.length);
  });

  it("returns a product page with category and related products", async () => {
    const page = await service.getProductPage("zetaaxis-signature-hoodie");
    expect(page?.product.name).toBe("ZetaAxis Signature Hoodie");
    expect(page?.category?.id).toBe("apparel");
    expect(page?.related).toHaveLength(4);
    expect(await service.getProductPage("not-a-product")).toBeNull();
  });

  it("returns store results with parsed filters and facets", async () => {
    const result = await service.getStoreProducts({ category: "apparel", page: "1" });
    expect(result.filters.category).toBe("apparel");
    expect(result.total).toBeGreaterThan(0);
    expect(result.page).toBe(1);
    expect(result.facets.categories.apparel).toBeGreaterThan(0);
  });
});

describe("searchProducts", () => {
  it("matches product names, tags, categories, and design types case-insensitively", async () => {
    const hoodie = await service.searchProducts("HOODIE");
    expect(hoodie.some((product) => product.slug === "zetaaxis-signature-hoodie")).toBe(true);

    const apparel = await service.searchProducts("apparel");
    expect(apparel.length).toBeGreaterThan(0);
    expect(apparel.every((product) => product.categoryId === "apparel")).toBe(true);

    const limited = await service.searchProducts("limited");
    expect(limited.length).toBeGreaterThan(0);
    expect(limited.some((product) => product.designType === "limited")).toBe(true);
  });

  it("requires every token to match", async () => {
    const matches = await service.searchProducts("cotton hoodie");
    expect(matches.some((product) => product.slug === "zetaaxis-signature-hoodie")).toBe(true);

    expect(await service.searchProducts("hoodie something-that-does-not-exist")).toEqual([]);
  });

  it("returns an empty list for blank queries and unknown terms", async () => {
    expect(await service.searchProducts("")).toEqual([]);
    expect(await service.searchProducts("   ")).toEqual([]);
    expect(await service.searchProducts("zzzz-no-match")).toEqual([]);
  });
});
