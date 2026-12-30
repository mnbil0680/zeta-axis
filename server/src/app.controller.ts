import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './auth/decorators/public.decorator.js';

@ApiTags('Storefront')
@Public()
@Controller()
export class AppController {
  @Get()
  @ApiOperation({
    summary: 'API index',
    description: 'Lists the main API entry points and interactive documentation links.',
  })
  @ApiOkResponse({ description: 'API metadata and endpoint links' })
  index() {
    return {
      name: 'ZetaAxis API',
      status: 'ok',
      docs: '/api/docs',
      openapi: '/api/docs-json',
      health: '/api/health',
      endpoints: {
        catalog: '/api/catalog',
        categories: '/api/categories',
        products: '/api/products',
        services: '/api/services',
        shippingRates: '/api/shipping-rates',
        settings: '/api/settings',
        orders: '/api/orders',
        serviceRequests: '/api/service-requests',
        auth: '/api/auth',
        users: '/api/users',
        accountRequests: '/api/account-requests',
        dashboard: '/api/dashboard/summary',
      },
    };
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check' })
  @ApiOkResponse({
    description: 'Service is healthy',
    schema: { type: 'object', properties: { status: { type: 'string', example: 'ok' } } },
  })
  health() {
    return { status: 'ok' };
  }
}
