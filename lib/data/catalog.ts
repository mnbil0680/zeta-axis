import {
  categories,
  products,
  services,
  settings,
  shipping,
} from "./catalog-data";
import type {
  Catalog,
  Category,
  Product,
  Service,
  ShippingRate,
} from "./types";

/**
 * Catalogue repository.
 *
 * The MVP ships with a typed, in-memory catalogue so the storefront works
 * without credentials. This module is the single read path: swap the bodies
 * below for Google Sheets reads (see docs/04 §6) without touching pages.
 */
export async function getCatalog(): Promise<Catalog> {
  return {
    products: products.filter((product) => product.isActive),
    categories: categories.filter((category) => category.isActive),
    services: services.filter((service) => service.isActive),
    shipping,
    settings,
  };
}

export async function getProducts(): Promise<Product[]> {
  return (await getCatalog()).products;
}

export async function getCategories(): Promise<Category[]> {
  return (await getCatalog()).categories;
}

export async function getServices(): Promise<Service[]> {
  return (await getCatalog()).services;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return (await getProducts()).find((product) => product.slug === slug) ?? null;
}

export async function getFeaturedProducts(limit = 6): Promise<Product[]> {
  return (await getProducts()).filter((product) => product.isFeatured).slice(0, limit);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const all = await getProducts();
  const sameCategory = all.filter(
    (candidate) => candidate.categoryId === product.categoryId && candidate.id !== product.id,
  );
  const others = all.filter(
    (candidate) => candidate.categoryId !== product.categoryId && candidate.id !== product.id,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  return (await getServices()).find((service) => service.slug === slug) ?? null;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return (await getCategories()).find((category) => category.slug === slug) ?? null;
}

export async function getShippingRates(): Promise<ShippingRate[]> {
  return (await getCatalog()).shipping;
}

export async function getShippingRate(governorate: string): Promise<ShippingRate | null> {
  return (await getShippingRates()).find((rate) => rate.governorate === governorate) ?? null;
}

export async function getSiteSettings() {
  return (await getCatalog()).settings;
}

export async function searchProducts(query: string): Promise<Product[]> {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const tokens = term.split(/\s+/).filter(Boolean);
  const categoryById = new Map((await getCategories()).map((category) => [category.id, category.name]));

  return (await getProducts()).filter((product) => {
    const haystack = [
      product.name,
      product.subtitle,
      product.description,
      product.categoryId,
      categoryById.get(product.categoryId) ?? "",
      product.designType,
      ...product.tags,
    ]
      .join(" ")
      .toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}
