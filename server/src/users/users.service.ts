import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  DEFAULT_SUPERADMIN_EMAIL,
  DEFAULT_SUPERADMIN_PASSWORD,
  SUPERADMIN_ID,
  SUPERADMIN_NAME,
} from '../auth/auth.constants.js';
import { hashPassword } from '../auth/password.js';
import type { RequestableRole } from '../auth/permissions.js';
import {
  fieldErrorsFrom,
  type FormFieldErrors,
} from '../common/validation/checkout.js';
import { USERS_REPOSITORY } from './repository.token.js';
import {
  UserEmailTakenError,
  toPublicUser,
  type PublicUser,
  type UserRecord,
  type UsersRepository,
} from './users.repository.js';
import { CreateUserSchema, UpdateUserStatusSchema } from './users.validation.js';

export type CreateManagedUserInput = {
  name: string;
  email: string;
  phone?: string;
  role: RequestableRole;
  password: string;
  organization?: string;
  sourceRequestId?: string;
  mustChangePassword?: boolean;
};

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @Inject(USERS_REPOSITORY) private readonly usersRepository: UsersRepository,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.ensureSuperAdmin();
  }

  async ensureSuperAdmin(): Promise<UserRecord> {
    const email = process.env.SUPERADMIN_EMAIL?.trim() || DEFAULT_SUPERADMIN_EMAIL;
    const password = process.env.SUPERADMIN_PASSWORD || DEFAULT_SUPERADMIN_PASSWORD;
    const passwordHash = await hashPassword(password);
    return this.usersRepository.ensureSuperAdmin({
      id: SUPERADMIN_ID,
      name: SUPERADMIN_NAME,
      email,
      passwordHash,
    });
  }

  async listUsers(): Promise<PublicUser[]> {
    const users = await this.usersRepository.list();
    return users.map(toPublicUser);
  }

  async findRecordById(id: string): Promise<UserRecord | null> {
    return this.usersRepository.findById(id);
  }

  async findRecordByEmail(email: string): Promise<UserRecord | null> {
    return this.usersRepository.findByEmail(email);
  }

  async createUser(raw: unknown): Promise<PublicUser> {
    const parsed = CreateUserSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    return this.createManagedUser(parsed.data);
  }

  async createManagedUser(input: CreateManagedUserInput): Promise<PublicUser> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.usersRepository.findByEmail(email);
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const passwordHash = await hashPassword(input.password);
    const now = new Date().toISOString();
    const id = `usr_${randomUUID().replace(/-/g, '').slice(0, 12)}`;

    try {
      const record = await this.usersRepository.create({
        id,
        name: input.name.trim(),
        email,
        ...(input.phone ? { phone: input.phone } : {}),
        role: input.role,
        status: 'active',
        passwordHash,
        mustChangePassword: input.mustChangePassword ?? false,
        isFixedSuperAdmin: false,
        createdAt: now,
        updatedAt: now,
        ...(input.organization ? { organization: input.organization } : {}),
        ...(input.sourceRequestId ? { sourceRequestId: input.sourceRequestId } : {}),
      });
      return toPublicUser(record);
    } catch (error) {
      if (error instanceof UserEmailTakenError) {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }
  }

  async updateUserStatus(id: string, raw: unknown): Promise<PublicUser> {
    const parsed = UpdateUserStatusSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Choose a valid account status.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const existing = await this.findRecordById(id);
    if (!existing) throw new NotFoundException('User not found.');
    if (existing.role === 'SuperAdmin' || existing.isFixedSuperAdmin) {
      throw new ForbiddenException('The SuperAdmin account is protected and cannot be changed.');
    }

    const updated = await this.usersRepository.update(id, {
      status: parsed.data.status,
      updatedAt: new Date().toISOString(),
    });
    if (!updated) throw new NotFoundException('User not found.');
    return toPublicUser(updated);
  }

  async updatePassword(
    id: string,
    passwordHash: string,
    mustChangePassword: boolean,
  ): Promise<UserRecord> {
    const updated = await this.usersRepository.update(id, {
      passwordHash,
      mustChangePassword,
      updatedAt: new Date().toISOString(),
    });
    if (!updated) throw new NotFoundException('User not found.');
    return updated;
  }
}
