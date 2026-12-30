import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { setupSwagger } from './../src/swagger.js';

describe('ZetaAxis API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    setupSwagger(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api returns the API index', async () => {
    const response = await request(app.getHttpServer())
      .get('/api')
      .expect(200);

    expect(response.body).toMatchObject({
      name: 'ZetaAxis API',
      status: 'ok',
      health: '/api/health',
    });
  });

  it('GET /api/health', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('GET /api/catalog returns the storefront catalogue', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/catalog')
      .expect(200);

    expect(response.body.products.length).toBeGreaterThan(0);
    expect(response.body.categories.length).toBeGreaterThan(0);
    expect(response.body.services.length).toBeGreaterThan(0);
  });

  it('GET /api/products filters and paginates', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/products?category=apparel&page=1')
      .expect(200);

    expect(response.body.filters.category).toBe('apparel');
    expect(response.body.facets.categories.apparel).toBeGreaterThan(0);
    expect(
      response.body.items.every(
        (product: { categoryId: string }) => product.categoryId === 'apparel',
      ),
    ).toBe(true);
  });

  it('GET /api/products/:slug returns a 404 for unknown products', () => {
    return request(app.getHttpServer())
      .get('/api/products/not-a-product')
      .expect(404);
  });

  it('serves Swagger UI and the OpenAPI document', async () => {
    const docs = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);

    expect(docs.body.openapi).toMatch(/^3\./);
    expect(docs.body.info).toMatchObject({ title: 'ZetaAxis API', version: '1.0.0' });
    expect(docs.body.components.securitySchemes['bearer-auth']).toMatchObject({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    });
    expect(docs.body.paths['/api/auth/login']).toBeDefined();
    expect(docs.body.paths['/api/account-requests']).toBeDefined();
    expect(docs.body.paths['/api/dashboard/summary']).toBeDefined();
    expect(docs.body.tags.map((tag: { name: string }) => tag.name)).toEqual(
      expect.arrayContaining([
        'Storefront',
        'Orders',
        'Service Requests',
        'Auth',
        'Users',
        'Account Requests',
        'Dashboard',
      ]),
    );

    const html = await request(app.getHttpServer()).get('/api/docs').expect(200);
    expect(html.text).toContain('Swagger UI');
  });
});
