import { Injectable } from '@nestjs/common';
import { categories, products, services, settings, shipping } from './catalog.data.js';
import { applyFilters, parseFilters, type ProductFilters } from './filters.js';
import type { Catalog, Category, Product, Service, ShippingRate } from '../common/types.js';

export type CatalogQuery = Record<string, string | string[] | undefined>;

export interface StoreProductsResult {
  items: Product[];
  total: number;
  page: number;
  pageCount: number;
  facets: ReturnType<typeof applyFilters>['facets'];
  filters: ProductFilters;
}

export interface ProductPageResult {
  product: Product;
  category: Category | null;
  related: Product[];
}

/**
 * Catalogue service.
 *
 * The MVP ships with a typed, in-memory catalogue so the storefront works
 * without credentials. This service is the single read path: swap the bodies
 * below for Google Sheets reads (see docs/04 §6) without touching controllers.
 */
@Injectable()
export class CatalogService {
  async getCatalog(): Promise<Catalog> {
    return {
      products: products.filter((product) => product.isActive),
      categories: categories.filter((category) => category.isActive),
      services: services.filter((service) => service.isActive),
      shipping,
      settings,
    };
  }

  async getProducts(): Promise<Product[]> {
    return (await this.getCatalog()).products;
  }

  async getCategories(): Promise<Category[]> {
    return (await this.getCatalog()).categories;
  }

  async getServices(): Promise<Service[]> {
    return (await this.getCatalog()).services;
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    return (await this.getProducts()).find((product) => product.slug === slug) ?? null;
  }

  async getFeaturedProducts(limit = 6): Promise<Product[]> {
    return (await this.getProducts()).filter((product) => product.isFeatured).slice(0, limit);
  }

  async getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
    const all = await this.getProducts();
    const sameCategory = all.filter(
      (candidate) => candidate.categoryId === product.categoryId && candidate.id !== product.id,
    );
    const others = all.filter(
      (candidate) => candidate.categoryId !== product.categoryId && candidate.id !== product.id,
    );
    return [...sameCategory, ...others].slice(0, limit);
  }

  async getServiceBySlug(slug: string): Promise<Service | null> {
    return (await this.getServices()).find((service) => service.slug === slug) ?? null;
  }

  async getCategoryBySlug(slug: string): Promise<Category | null> {
    return (await this.getCategories()).find((category) => category.slug === slug) ?? null;
  }

  async getShippingRates(): Promise<ShippingRate[]> {
    return (await this.getCatalog()).shipping;
  }

  async getShippingRate(governorate: string): Promise<ShippingRate | null> {
    return (await this.getShippingRates()).find((rate) => rate.governorate === governorate) ?? null;
  }

  async getSiteSettings() {
    return (await this.getCatalog()).settings;
  }

  async searchProducts(query: string): Promise<Product[]> {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    const tokens = term.split(/\s+/).filter(Boolean);
    const categoryById = new Map(
      (await this.getCategories()).map((category) => [category.id, category.name]),
    );

    return (await this.getProducts()).filter((product) => {
      const haystack = [
        product.name,
        product.subtitle,
        product.description,
        product.categoryId,
        categoryById.get(product.categoryId) ?? '',
        product.designType,
        ...product.tags,
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }

  async getStoreProducts(query: CatalogQuery): Promise<StoreProductsResult> {
    const filters = parseFilters(query);
    const catalog = await this.getCatalog();
    const result = applyFilters(catalog.products, filters);
    return { ...result, filters };
  }

  async getProductPage(slug: string): Promise<ProductPageResult | null> {
    const product = await this.getProductBySlug(slug);
    if (!product) return null;
    const [category, related] = await Promise.all([
      this.getCategories().then(
        (entries) => entries.find((entry) => entry.id === product.categoryId) ?? null,
      ),
      this.getRelatedProducts(product, 4),
    ]);
    return { product, category, related };
  }
}
