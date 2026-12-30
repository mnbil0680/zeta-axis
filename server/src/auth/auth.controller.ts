import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Permissions } from './decorators/permissions.decorator.js';
import { Public } from './decorators/public.decorator.js';
import type { AuthenticatedUser } from './auth.types.js';
import { AuthService } from './auth.service.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Sign in and obtain a JWT',
    description:
      'Validates email and password. The frontend stores the returned token in an HttpOnly session cookie.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email', example: 'superadminanas@zetaaxis.com' },
        password: { type: 'string', example: 'superadminanas@123456' },
      },
    },
  })
  @ApiOkResponse({
    description: 'Access token and authenticated user',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string' },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string' },
            mustChangePassword: { type: 'boolean' },
            permissions: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiUnauthorizedResponse({ description: 'Invalid email or password' })
  @ApiForbiddenResponse({ description: 'Account suspended' })
  login(@Body() body: unknown) {
    return this.authService.login(body);
  }

  @Get('me')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({ summary: 'Get the signed-in user' })
  @ApiOkResponse({ description: 'Authenticated user and effective permissions' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  me(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @Permissions('profile:manage')
  @ApiBearerAuth('bearer-auth')
  @ApiOperation({
    summary: 'Change own password',
    description:
      'Verifies the current password and sets a new one. Clears the forced password-change flag.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['currentPassword', 'newPassword'],
      properties: {
        currentPassword: { type: 'string' },
        newPassword: { type: 'string', minLength: 8, example: 'NewStrongPass123' },
      },
    },
  })
  @ApiOkResponse({
    description: 'Password changed',
    schema: { type: 'object', properties: { status: { type: 'string', example: 'ok' } } },
  })
  @ApiBadRequestResponse({ description: 'Validation failed or current password incorrect' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  changePassword(@CurrentUser() user: AuthenticatedUser, @Body() body: unknown) {
    return this.authService.changePassword(user.id, body);
  }
}
