import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { AnyPermissions, Permissions } from '../auth/decorators/permissions.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { OrdersService } from './orders.service.js';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Post()
  @ApiOperation({
    summary: 'Submit a guest checkout order',
    description: 'Public storefront checkout. Prices are recalculated on the server.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['submissionId', 'name', 'phone', 'governorate', 'city', 'address', 'paymentMethod', 'openedAt', 'items'],
      properties: {
        submissionId: { type: 'string', format: 'uuid' },
        name: { type: 'string' },
        phone: { type: 'string', example: '01000000000' },
        email: { type: 'string', format: 'email' },
        governorate: { type: 'string' },
        city: { type: 'string' },
        address: { type: 'string' },
        notes: { type: 'string' },
        paymentMethod: { type: 'string', enum: ['cod'] },
        honeypot: { type: 'string', example: '' },
        openedAt: { type: 'number' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              productId: { type: 'string' },
              size: { type: 'string' },
              color: { type: 'string' },
              qty: { type: 'number' },
            },
          },
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Order reference and tracking token',
    schema: {
      type: 'object',
      properties: {
        orderId: { type: 'string', example: 'ZA-1A2B3C4D' },
        token: { type: 'string' },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Validation or pricing error' })
  submitOrder(@Body() body: unknown) {
    return this.ordersService.submitOrder(body);
  }

  @Public()
  @Post('lookup')
  @ApiOperation({ summary: 'Look up an order using order ID and phone number' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['orderId', 'phone'],
      properties: {
        orderId: { type: 'string', example: 'ZA-1A2B3C4D' },
        phone: { type: 'string', example: '01000000000' },
      },
    },
  })
  @ApiOkResponse({ description: 'Order reference and tracking token' })
  @ApiNotFoundResponse({ description: 'Order not found' })
  lookupOrder(@Body() body: unknown) {
    return this.ordersService.lookupOrder(body);
  }

  @Get()
  @Permissions('orders:read')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({
    summary: 'List orders visible to the signed-in role',
    description:
      'Staff roles with orders:read_all receive every order. The User role receives only orders matched to its account email.',
  })
  @ApiOkResponse({ description: 'Array of orders' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Role cannot view orders' })
  listOrders(@CurrentUser() user: AuthenticatedUser) {
    return this.ordersService.listOrders(user);
  }

  @Patch(':orderId/status')
  @AnyPermissions('orders:update', 'orders:update_production', 'orders:update_delivery')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({
    summary: 'Update an order status',
    description:
      'Admin may set any status. PrintVendor may set design_approved, in_production or quality_check. Delivery may set out_for_delivery, delivered or completed.',
  })
  @ApiParam({ name: 'orderId', example: 'ZA-1A2B3C4D' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['status'],
      properties: {
        status: {
          type: 'string',
          enum: [
            'received',
            'confirmed',
            'design_approved',
            'in_production',
            'quality_check',
            'ready_for_shipment',
            'out_for_delivery',
            'delivered',
            'completed',
            'cancelled',
          ],
        },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated order' })
  @ApiBadRequestResponse({ description: 'Invalid status' })
  @ApiForbiddenResponse({ description: 'Role cannot set this status' })
  @ApiNotFoundResponse({ description: 'Order not found' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  updateStatus(
    @Param('orderId') orderId: string,
    @Body() body: unknown,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.ordersService.updateOrderStatus(orderId, body, user);
  }

  @Public()
  @Get(':orderId')
  @ApiOperation({
    summary: 'Get public order tracking',
    description: 'Requires the tracking token issued at order submission or lookup.',
  })
  @ApiParam({ name: 'orderId', example: 'ZA-1A2B3C4D' })
  @ApiOkResponse({ description: 'Order tracking timeline' })
  @ApiNotFoundResponse({ description: 'Order not found or invalid token' })
  getTracking(@Param('orderId') orderId: string, @Query('token') token?: string) {
    return this.ordersService.getTracking(orderId, token);
  }
}
