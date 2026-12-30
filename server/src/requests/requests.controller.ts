import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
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
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { RequestsService } from './requests.service.js';

@ApiTags('Service Requests')
@Controller('service-requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Public()
  @Post()
  @ApiOperation({
    summary: 'Submit a service or custom order request',
    description: 'Public storefront form.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['submissionId', 'serviceId', 'requestType', 'name', 'phone', 'description', 'openedAt'],
      properties: {
        submissionId: { type: 'string', format: 'uuid' },
        serviceId: { type: 'string', example: 'printing' },
        requestType: { type: 'string', enum: ['service', 'custom_order'] },
        name: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string', format: 'email' },
        quantity: { type: 'number' },
        description: { type: 'string' },
        honeypot: { type: 'string', example: '' },
        openedAt: { type: 'number' },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Request reference',
    schema: {
      type: 'object',
      properties: { requestId: { type: 'string', example: 'REQ-1A2B3C4D' } },
    },
  })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  submitServiceRequest(@Body() body: unknown) {
    return this.requestsService.submitServiceRequest(body);
  }

  @Get()
  @Permissions('service_requests:read')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({
    summary: 'List service requests visible to the signed-in role',
    description:
      'Staff roles with service_requests:read_all receive every request. The User role receives only requests matched to its account email.',
  })
  @ApiOkResponse({ description: 'Array of service requests' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'Role cannot view service requests' })
  listRequests(@CurrentUser() user: AuthenticatedUser) {
    return this.requestsService.listServiceRequests(user);
  }

  @Patch(':requestId/status')
  @Permissions('service_requests:update')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({
    summary: 'Update a service request status',
    description: 'Available to Admin, Moderator and SuperAdmin.',
  })
  @ApiParam({ name: 'requestId', example: 'REQ-1A2B3C4D' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['status'],
      properties: {
        status: {
          type: 'string',
          enum: ['new', 'in_review', 'contacted', 'closed'],
        },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated service request' })
  @ApiBadRequestResponse({ description: 'Invalid status' })
  @ApiForbiddenResponse({ description: 'Role cannot update service requests' })
  @ApiNotFoundResponse({ description: 'Service request not found' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  updateStatus(
    @Param('requestId') requestId: string,
    @Body() body: unknown,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.requestsService.updateServiceRequestStatus(requestId, body, user);
  }
}
