import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  fieldErrorsFrom,
  type FormFieldErrors,
} from '../common/validation/checkout.js';
import { toPublicUser, type UserRecord } from '../users/users.repository.js';
import { UsersService } from '../users/users.service.js';
import type { AuthenticatedUser, JwtPayload } from './auth.types.js';
import { ChangePasswordSchema, LoginSchema } from './auth.validation.js';
import { hashPassword, verifyPassword } from './password.js';
import { permissionsForRole } from './permissions.js';

export type LoginResponse = {
  accessToken: string;
  user: AuthenticatedUser;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  toAuthenticatedUser(record: UserRecord): AuthenticatedUser {
    return {
      ...toPublicUser(record),
      permissions: permissionsForRole(record.role),
    };
  }

  async login(raw: unknown): Promise<LoginResponse> {
    const parsed = LoginSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const record = await this.usersService.findRecordByEmail(parsed.data.email);
    const valid = record
      ? await verifyPassword(parsed.data.password, record.passwordHash)
      : false;

    if (!record || !valid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (record.status !== 'active') {
      throw new ForbiddenException(
        'This account has been suspended. Please contact a SuperAdmin.',
      );
    }

    const payload: JwtPayload = {
      sub: record.id,
      email: record.email,
      role: record.role,
    };
    const accessToken = await this.jwtService.signAsync(payload);
    return { accessToken, user: this.toAuthenticatedUser(record) };
  }

  async changePassword(userId: string, raw: unknown): Promise<{ status: 'ok' }> {
    const parsed = ChangePasswordSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const record = await this.usersService.findRecordById(userId);
    if (!record) {
      throw new UnauthorizedException('Your session is no longer valid.');
    }

    const matches = await verifyPassword(parsed.data.currentPassword, record.passwordHash);
    if (!matches) {
      throw new BadRequestException({
        message: 'Your current password is incorrect.',
        fieldErrors: { currentPassword: ['Your current password is incorrect.'] },
      });
    }

    if (parsed.data.currentPassword === parsed.data.newPassword) {
      throw new BadRequestException({
        message: 'Choose a new password that is different from your current password.',
        fieldErrors: { newPassword: ['Choose a different password.'] },
      });
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await this.usersService.updatePassword(userId, passwordHash, false);
    return { status: 'ok' };
  }
}
