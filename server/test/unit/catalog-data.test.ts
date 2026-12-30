import { describe, expect, it } from "vitest";
import {
  categories,
  products,
  services,
  settings,
  shipping,
} from "../../src/catalog/catalog.data.js";

describe("catalogue data contract", () => {
  it("has unique category, product, and service IDs", () => {
    const categoryIds = categories.map((category) => category.id);
    const productIds = products.map((product) => product.id);
    const serviceIds = services.map((service) => service.id);

    expect(new Set(categoryIds).size).toBe(categoryIds.length);
    expect(new Set(productIds).size).toBe(productIds.length);
    expect(new Set(serviceIds).size).toBe(serviceIds.length);
  });

  it("has unique slugs for public routes", () => {
    const productSlugs = products.map((product) => product.slug);
    const serviceSlugs = services.map((service) => service.slug);
    const categorySlugs = categories.map((category) => category.slug);

    expect(new Set(productSlugs).size).toBe(productSlugs.length);
    expect(new Set(serviceSlugs).size).toBe(serviceSlugs.length);
    expect(new Set(categorySlugs).size).toBe(categorySlugs.length);
  });

  it("references only valid, active categories", () => {
    const activeCategories = new Set(
      categories.filter((category) => category.isActive).map((category) => category.id),
    );

    for (const product of products) {
      expect(activeCategories.has(product.categoryId), product.id).toBe(true);
    }
  });

  it("has valid prices, ratings, stock, and media", () => {
    for (const product of products) {
      expect(product.price, product.id).toBeGreaterThanOrEqual(0);
      if (product.compareAtPrice !== undefined) {
        expect(product.compareAtPrice, product.id).toBeGreaterThan(product.price);
      }
      expect(["in_stock", "low", "out"]).toContain(product.stockStatus);
      expect(["originals", "limited", "community", "basic"]).toContain(
        product.designType,
      );
      expect(product.images.every(Boolean), product.id).toBe(true);
      expect(product.sizes.every(Boolean), product.id).toBe(true);
      expect(product.colors.every((color) => color.name && color.hex), product.id).toBe(true);
      if (product.rating !== undefined) {
        expect(product.rating, product.id).toBeGreaterThanOrEqual(0);
        expect(product.rating, product.id).toBeLessThanOrEqual(5);
      }
    }
  });

  it("has complete service content", () => {
    for (const service of services) {
      expect(service.name, service.id).toBeTruthy();
      expect(service.summary, service.id).toBeTruthy();
      expect(service.description, service.id).toBeTruthy();
      expect(service.features.length, service.id).toBeGreaterThan(0);
      if (service.startingPrice !== undefined) {
        expect(service.startingPrice, service.id).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("has unique, valid shipping rates", () => {
    const governorates = shipping.map((rate) => rate.governorate);

    expect(new Set(governorates).size).toBe(governorates.length);
    for (const rate of shipping) {
      expect(rate.fee).toBeGreaterThanOrEqual(0);
      expect(rate.etaMinDays).toBeGreaterThan(0);
      expect(rate.etaMaxDays).toBeGreaterThanOrEqual(rate.etaMinDays);
    }
  });

  it("has complete site settings", () => {
    expect(settings.supportPhone).toMatch(/\d/);
    expect(settings.supportWhatsapp).toMatch(/\d/);
    expect(settings.supportEmail).toContain("@");
    expect(settings.freeShippingThreshold).toBeGreaterThan(0);
  });
});
