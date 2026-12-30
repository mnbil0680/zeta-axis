import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { UsersService } from './users.service.js';

@ApiTags('Users')
@ApiBearerAuth('bearer-auth')
@ApiUnauthorizedResponse({ description: 'Authentication required' })
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions('users:manage')
  @ApiOperation({
    summary: 'List all user accounts',
    description: 'SuperAdmin only. Returns every account, including the protected SuperAdmin account.',
  })
  @ApiOkResponse({ description: 'Array of public user accounts' })
  @ApiForbiddenResponse({ description: 'SuperAdmin permission required' })
  listUsers() {
    return this.usersService.listUsers();
  }

  @Post()
  @Permissions('users:manage')
  @ApiOperation({
    summary: 'Manually create an account',
    description:
      'SuperAdmin only. Creates an account for any requestable role. Creating another SuperAdmin is not allowed.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name', 'email', 'role', 'password'],
      properties: {
        name: { type: 'string', example: 'Mona Hassan' },
        email: { type: 'string', format: 'email', example: 'mona@zetaaxis.com' },
        phone: { type: 'string', example: '01000000000' },
        role: {
          type: 'string',
          enum: ['Admin', 'Moderator', 'Supplier', 'PrintVendor', 'Delivery', 'User'],
          example: 'Admin',
        },
        password: { type: 'string', minLength: 8, example: 'StrongPass123' },
      },
    },
  })
  @ApiCreatedResponse({ description: 'Created public user account' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiConflictResponse({ description: 'Email already exists' })
  @ApiForbiddenResponse({ description: 'SuperAdmin permission required' })
  createUser(@Body() body: unknown) {
    return this.usersService.createUser(body);
  }

  @Patch(':id/status')
  @Permissions('users:manage')
  @ApiOperation({
    summary: 'Activate or suspend an account',
    description: 'SuperAdmin only. The fixed SuperAdmin account cannot be suspended.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['status'],
      properties: {
        status: { type: 'string', enum: ['active', 'suspended'], example: 'suspended' },
      },
    },
  })
  @ApiOkResponse({ description: 'Updated public user account' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiForbiddenResponse({ description: 'SuperAdmin account is protected' })
  updateUserStatus(@Param('id') id: string, @Body() body: unknown) {
    return this.usersService.updateUserStatus(id, body);
  }
}
