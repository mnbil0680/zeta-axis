import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { DashboardService } from './dashboard.service.js';

@ApiTags('Dashboard')
@ApiBearerAuth('bearer-auth')
@ApiUnauthorizedResponse({ description: 'Authentication required' })
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @Permissions('dashboard:view')
  @ApiOperation({
    summary: 'Get permission-aware dashboard counts',
    description:
      'Returns counts only for modules the signed-in role can access: orders, service requests and (for SuperAdmin) users/account requests.',
  })
  @ApiOkResponse({
    description: 'Dashboard summary',
    schema: {
      type: 'object',
      properties: {
        orders: {
          type: 'object',
          nullable: true,
          properties: {
            total: { type: 'number' },
            active: { type: 'number' },
            delivered: { type: 'number' },
          },
        },
        serviceRequests: {
          type: 'object',
          nullable: true,
          properties: {
            total: { type: 'number' },
            open: { type: 'number' },
          },
        },
        users: {
          type: 'object',
          nullable: true,
          properties: {
            total: { type: 'number' },
            active: { type: 'number' },
            suspended: { type: 'number' },
            pendingRequests: { type: 'number' },
          },
        },
      },
    },
  })
  @ApiForbiddenResponse({ description: 'Dashboard access required' })
  getSummary(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.getSummary(user);
  }
}
