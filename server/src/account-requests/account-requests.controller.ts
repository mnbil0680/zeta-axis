import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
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
import { AccountRequestsService } from './account-requests.service.js';

@ApiTags('Account Requests')
@Controller('account-requests')
export class AccountRequestsController {
  constructor(private readonly accountRequestsService: AccountRequestsService) {}

  @Public()
  @Post()
  @ApiOperation({
    summary: 'Submit an account request',
    description:
      'Public form submission. Requests are reviewed by SuperAdmin; accounts are only created after approval or manual SuperAdmin creation.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['fullName', 'email', 'phone', 'requestedRole', 'reason'],
      properties: {
        fullName: { type: 'string', example: 'Mona Hassan' },
        email: { type: 'string', format: 'email', example: 'mona@zetaaxis.com' },
        phone: { type: 'string', example: '01000000000' },
        requestedRole: {
          type: 'string',
          enum: ['Admin', 'Moderator', 'Supplier', 'PrintVendor', 'Delivery', 'User'],
          example: 'Supplier',
        },
        organization: { type: 'string', example: 'Mona Prints' },
        reason: {
          type: 'string',
          minLength: 10,
          example: 'I supply custom apparel blanks and want to manage incoming orders.',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Request reference',
    schema: {
      type: 'object',
      properties: { requestId: { type: 'string', example: 'req_1a2b3c4d5e6f' } },
    },
  })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiConflictResponse({ description: 'Email already exists or has a pending request' })
  submitRequest(@Body() body: unknown) {
    return this.accountRequestsService.submitRequest(body);
  }

  @Get()
  @Permissions('account_requests:review')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({
    summary: 'List account requests',
    description: 'SuperAdmin only. Includes pending, approved and rejected requests.',
  })
  @ApiOkResponse({ description: 'Array of account requests' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'SuperAdmin permission required' })
  listRequests() {
    return this.accountRequestsService.listRequests();
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @Permissions('account_requests:review')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({
    summary: 'Approve an account request',
    description:
      'SuperAdmin only. Creates the requested account with a generated temporary password, returned once in this response. The account must change its password after first sign-in.',
  })
  @ApiParam({ name: 'id', example: 'req_1a2b3c4d5e6f' })
  @ApiOkResponse({
    description: 'Created account and one-time temporary password',
    schema: {
      type: 'object',
      properties: {
        request: { type: 'object' },
        account: { type: 'object' },
        temporaryPassword: { type: 'string', example: 'Za-1a2b3c4d5e-A1!' },
      },
    },
  })
  @ApiConflictResponse({ description: 'Request already reviewed or email conflict' })
  @ApiNotFoundResponse({ description: 'Account request not found' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'SuperAdmin permission required' })
  approveRequest(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.accountRequestsService.approveRequest(id, user);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @Permissions('account_requests:review')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({
    summary: 'Reject an account request',
    description: 'SuperAdmin only. Marks a pending request as rejected with an optional note.',
  })
  @ApiParam({ name: 'id', example: 'req_1a2b3c4d5e6f' })
  @ApiBody({
    required: false,
    schema: {
      type: 'object',
      properties: { note: { type: 'string', maxLength: 500 } },
    },
  })
  @ApiOkResponse({ description: 'Rejected account request' })
  @ApiConflictResponse({ description: 'Request already reviewed' })
  @ApiNotFoundResponse({ description: 'Account request not found' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiForbiddenResponse({ description: 'SuperAdmin permission required' })
  rejectRequest(
    @Param('id') id: string,
    @Body() body: unknown,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.accountRequestsService.rejectRequest(id, body, user);
  }
}
