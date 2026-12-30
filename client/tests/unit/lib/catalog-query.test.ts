import { describe, expect, it } from "vitest";
import { filtersToQuery, SORT_OPTIONS, type ProductFilters } from "@/lib/catalog-query";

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

describe("filtersToQuery", () => {
  it("exposes labelled sort options", () => {
    expect(SORT_OPTIONS.map((option) => option.value)).toEqual([
      "featured",
      "newest",
      "price-asc",
      "price-desc",
    ]);
    expect(SORT_OPTIONS.every((option) => option.label.length > 0)).toBe(true);
  });

  it("omits defaults", () => {
    expect(filtersToQuery(defaults())).toBe("");
  });

  it("serialises every active filter", () => {
    const query = filtersToQuery(
      defaults({
        category: "apparel",
        min: 100,
        max: 500,
        sizes: ["S", "M"],
        colors: ["Black", "White"],
        designTypes: ["originals", "limited"],
        sort: "price-desc",
        page: 2,
      }),
    );

    expect(query).toContain("category=apparel");
    expect(query).toContain("min=100");
    expect(query).toContain("max=500");
    expect(query).toContain("size=S%2CM");
    expect(query).toContain("color=Black%2CWhite");
    expect(query).toContain("design=originals%2Climited");
    expect(query).toContain("sort=price-desc");
    expect(query).toContain("page=2");
  });
});
