import { describe, expect, it } from "vitest";
import type { Product } from "../../src/common/types.js";
import {
  applyFilters,
  buildFacets,
  parseFilters,
  type ProductFilters,
} from "../../src/catalog/filters.js";

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "p1",
    slug: "product-1",
    name: "Product One",
    subtitle: "First product",
    description: "A test product",
    categoryId: "apparel",
    shopId: "zetaaxis",
    shopName: "ZetaAxis Official",
    designType: "basic",
    price: 100,
    sizes: ["S", "M"],
    colors: [
      { name: "Black", hex: "#000" },
      { name: "White", hex: "#fff" },
    ],
    images: ["/hero/tee.jpg"],
    stockStatus: "in_stock",
    isCustomizable: false,
    isFeatured: false,
    isActive: true,
    tags: ["tee"],
    createdAt: "2026-01-01",
    ...overrides,
  };
}

const products = [
  product({ id: "a", name: "Alpha", price: 100, categoryId: "apparel", designType: "basic", createdAt: "2026-01-01" }),
  product({ id: "b", name: "Beta", price: 300, categoryId: "apparel", designType: "originals", isFeatured: true, createdAt: "2026-03-01" }),
  product({ id: "c", name: "Gamma", price: 200, categoryId: "drinkware", designType: "limited", colors: [{ name: "Blue", hex: "#00f" }], sizes: ["L"], createdAt: "2026-02-01" }),
];

function defaults(overrides: Partial<ProductFilters> = {}): ProductFilters {
  return {
    sizes: [],
    colors: [],
    designTypes: [],
    sort: "featured",
    page: 1,
    perPage: 12,
    ...overrides,
  };
}

describe("parseFilters", () => {
  it("uses safe defaults", () => {
    expect(parseFilters({})).toEqual(defaults());
  });

  it("parses repeated and comma-separated lists, deduplicating values", () => {
    const parsed = parseFilters({
      category: "apparel",
      size: ["S", "M", "S"],
      color: "Black, White,Black",
      design: "originals,bogus,limited",
      sort: "price-asc",
      page: "3.9",
      min: "100",
      max: "not-a-number",
    });

    expect(parsed.category).toBe("apparel");
    expect(parsed.sizes).toEqual(["S", "M"]);
    expect(parsed.colors).toEqual(["Black", "White"]);
    expect(parsed.designTypes).toEqual(["originals", "limited"]);
    expect(parsed.sort).toBe("price-asc");
    expect(parsed.page).toBe(3);
    expect(parsed.min).toBe(100);
    expect(parsed.max).toBeUndefined();
  });

  it("falls back for invalid sort and page values", () => {
    expect(parseFilters({ sort: "not-a-sort" }).sort).toBe("featured");
    expect(parseFilters({ page: "0" }).page).toBe(1);
    expect(parseFilters({ page: "-4" }).page).toBe(1);
    expect(parseFilters({ page: "nope" }).page).toBe(1);
  });
});

describe("applyFilters", () => {
  it("filters by category, price, size, colour, and design type", () => {
    expect(applyFilters(products, defaults({ category: "apparel" })).total).toBe(2);
    expect(applyFilters(products, defaults({ min: 200 })).total).toBe(2);
    expect(applyFilters(products, defaults({ min: 200, max: 200 })).total).toBe(1);
    expect(applyFilters(products, defaults({ sizes: ["L"] })).items[0]?.id).toBe("c");
    expect(applyFilters(products, defaults({ colors: ["black"] })).total).toBe(2);
    expect(applyFilters(products, defaults({ colors: ["blue"] })).total).toBe(1);
    expect(
      applyFilters(products, defaults({ designTypes: ["originals", "limited"] })).total,
    ).toBe(2);
  });

  it("combines filters with AND semantics", () => {
    const result = applyFilters(
      products,
      defaults({ category: "apparel", min: 200, designTypes: ["originals"] }),
    );

    expect(result.items.map((item) => item.id)).toEqual(["b"]);
  });

  it("sorts by price, date, and featured status", () => {
    expect(applyFilters(products, defaults({ sort: "price-asc" })).items.map((p) => p.id)).toEqual([
      "a",
      "c",
      "b",
    ]);
    expect(applyFilters(products, defaults({ sort: "price-desc" })).items.map((p) => p.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
    expect(applyFilters(products, defaults({ sort: "newest" })).items.map((p) => p.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
    expect(applyFilters(products, defaults({ sort: "featured" })).items[0]?.id).toBe("b");
  });

  it("paginates and clamps out-of-range pages", () => {
    const many = Array.from({ length: 15 }, (_, index) =>
      product({ id: `p-${index}`, name: `Product ${index}` }),
    );

    const first = applyFilters(many, defaults());
    expect(first.items).toHaveLength(12);
    expect(first.page).toBe(1);
    expect(first.pageCount).toBe(2);

    const second = applyFilters(many, defaults({ page: 2 }));
    expect(second.items).toHaveLength(3);
    expect(second.page).toBe(2);

    const clamped = applyFilters(many, defaults({ page: 99 }));
    expect(clamped.page).toBe(2);
    expect(clamped.items).toHaveLength(3);
  });

  it("handles an empty result", () => {
    const result = applyFilters([], defaults());

    expect(result.items).toEqual([]);
    expect(result.total).toBe(0);
    expect(result.page).toBe(1);
    expect(result.pageCount).toBe(1);
  });
});

describe("buildFacets", () => {
  it("counts values and ignores the category filter for category counts", () => {
    const facets = buildFacets(products, defaults({ category: "apparel" }));

    expect(facets.categories).toEqual({ apparel: 2, drinkware: 1 });
    expect(facets.colors).toEqual({ Black: 2, White: 2, Blue: 1 });
    expect(facets.sizes).toEqual({ S: 2, M: 2, L: 1 });
    expect(facets.designTypes).toEqual({ basic: 1, originals: 1, limited: 1 });
    expect(facets.priceMin).toBe(100);
    expect(facets.priceMax).toBe(300);
  });

  it("applies non-category filters to facet counts", () => {
    const facets = buildFacets(products, defaults({ designTypes: ["originals"] }));

    expect(facets.categories).toEqual({ apparel: 1 });
    expect(facets.priceMin).toBe(300);
    expect(facets.priceMax).toBe(300);
  });

  it("returns safe zero values for an empty catalogue", () => {
    expect(buildFacets([], defaults())).toEqual({
      categories: {},
      colors: {},
      sizes: {},
      designTypes: {},
      priceMin: 0,
      priceMax: 0,
    });
  });
});
