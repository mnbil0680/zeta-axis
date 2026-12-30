import type { DesignType, Product } from "../common/types.js";

export type SortOption = "featured" | "newest" | "price-asc" | "price-desc";

export type ProductFilters = {
  category?: string;
  sizes: string[];
  colors: string[];
  designTypes: DesignType[];
  min?: number;
  max?: number;
  sort: SortOption;
  page: number;
  perPage: number;
};

export type FilterFacets = {
  categories: Record<string, number>;
  colors: Record<string, number>;
  sizes: Record<string, number>;
  designTypes: Record<string, number>;
  priceMin: number;
  priceMax: number;
};

export const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "featured", label: "Recommended" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const DESIGN_TYPES: DesignType[] = ["originals", "limited", "community", "basic"];

type ParamValue = string | string[] | undefined;

function first(value: ParamValue): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function list(value: ParamValue): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : value.split(",");
  return [...new Set(raw.map((item) => item.trim()).filter(Boolean))];
}

function toNumber(value: ParamValue): number | undefined {
  const raw = first(value);
  if (raw === undefined || raw === "") return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseFilters(searchParams: Record<string, ParamValue>): ProductFilters {
  const sort = first(searchParams.sort);
  const page = toNumber(searchParams.page) ?? 1;
  const designTypes = list(searchParams.design).filter((value): value is DesignType =>
    DESIGN_TYPES.includes(value as DesignType),
  );

  return {
    category: first(searchParams.category) || undefined,
    sizes: list(searchParams.size),
    colors: list(searchParams.color),
    designTypes,
    min: toNumber(searchParams.min),
    max: toNumber(searchParams.max),
    sort: SORT_OPTIONS.some((option) => option.value === sort)
      ? (sort as SortOption)
      : "featured",
    page: page > 0 ? Math.floor(page) : 1,
    perPage: 12,
  };
}

/** Serialises filters back into a query string, dropping defaults. */
export function filtersToQuery(filters: ProductFilters): string {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.min !== undefined) params.set("min", String(filters.min));
  if (filters.max !== undefined) params.set("max", String(filters.max));
  if (filters.sizes.length) params.set("size", filters.sizes.join(","));
  if (filters.colors.length) params.set("color", filters.colors.join(","));
  if (filters.designTypes.length) params.set("design", filters.designTypes.join(","));
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

function matches(product: Product, filters: ProductFilters, options: { ignoreCategory?: boolean } = {}) {
  if (!options.ignoreCategory && filters.category && product.categoryId !== filters.category) {
    return false;
  }
  if (filters.min !== undefined && product.price < filters.min) return false;
  if (filters.max !== undefined && product.price > filters.max) return false;
  if (filters.sizes.length) {
    const wanted = new Set(filters.sizes);
    if (!product.sizes.some((size) => wanted.has(size))) return false;
  }
  if (filters.colors.length) {
    const wanted = filters.colors.map((color) => color.toLowerCase());
    if (!product.colors.some((color) => wanted.includes(color.name.toLowerCase()))) return false;
  }
  if (filters.designTypes.length && !filters.designTypes.includes(product.designType)) {
    return false;
  }
  return true;
}

function sortProducts(items: Product[], sort: SortOption): Product[] {
  const sorted = [...items];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "newest":
      return sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    case "featured":
    default:
      return sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }
}

export function buildFacets(products: Product[], filters: ProductFilters): FilterFacets {
  const inScope = products.filter((product) => matches(product, filters, { ignoreCategory: true }));
  const categories: Record<string, number> = {};
  const colors: Record<string, number> = {};
  const sizes: Record<string, number> = {};
  const designTypes: Record<string, number> = {};

  for (const product of inScope) {
    categories[product.categoryId] = (categories[product.categoryId] ?? 0) + 1;
    designTypes[product.designType] = (designTypes[product.designType] ?? 0) + 1;
    for (const color of product.colors) {
      colors[color.name] = (colors[color.name] ?? 0) + 1;
    }
    for (const size of product.sizes) {
      sizes[size] = (sizes[size] ?? 0) + 1;
    }
  }

  const prices = inScope.map((product) => product.price);
  return {
    categories,
    colors,
    sizes,
    designTypes,
    priceMin: prices.length ? Math.min(...prices) : 0,
    priceMax: prices.length ? Math.max(...prices) : 0,
  };
}

export function applyFilters(products: Product[], filters: ProductFilters) {
  const filtered = sortProducts(
    products.filter((product) => matches(product, filters)),
    filters.sort,
  );
  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / filters.perPage));
  const page = Math.min(Math.max(1, filters.page), pageCount);
  const start = (page - 1) * filters.perPage;

  return {
    items: filtered.slice(start, start + filters.perPage),
    total,
    page,
    pageCount,
    facets: buildFacets(products, filters),
  };
}
