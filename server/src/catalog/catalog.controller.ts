import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator.js';
import { CatalogService, type CatalogQuery } from './catalog.service.js';

@ApiTags('Storefront')
@Public()
@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('catalog')
  getCatalog() {
    return this.catalogService.getCatalog();
  }

  @Get('categories')
  getCategories() {
    return this.catalogService.getCategories();
  }

  @Get('categories/:slug')
  async getCategory(@Param('slug') slug: string) {
    const category = await this.catalogService.getCategoryBySlug(slug);
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  @Get('products')
  getProducts(@Query() query: CatalogQuery) {
    return this.catalogService.getStoreProducts(query);
  }

  @Get('products/featured')
  getFeaturedProducts(@Query('limit') limit?: string) {
    const parsed = Number(limit);
    const safeLimit = Number.isFinite(parsed) && parsed > 0 ? Math.min(Math.floor(parsed), 50) : 6;
    return this.catalogService.getFeaturedProducts(safeLimit);
  }

  @Get('products/search')
  searchProducts(@Query('q') query?: string) {
    return this.catalogService.searchProducts(query ?? '');
  }

  @Get('products/:slug')
  async getProduct(@Param('slug') slug: string) {
    const page = await this.catalogService.getProductPage(slug);
    if (!page) throw new NotFoundException('Product not found');
    return page;
  }

  @Get('services')
  getServices() {
    return this.catalogService.getServices();
  }

  @Get('services/:slug')
  async getService(@Param('slug') slug: string) {
    const service = await this.catalogService.getServiceBySlug(slug);
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  @Get('shipping-rates')
  getShippingRates() {
    return this.catalogService.getShippingRates();
  }

  @Get('settings')
  getSiteSettings() {
    return this.catalogService.getSiteSettings();
  }
}
