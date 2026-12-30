import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { generateTemporaryPassword } from '../auth/password.js';
import {
  fieldErrorsFrom,
  type FormFieldErrors,
} from '../common/validation/checkout.js';
import { UsersService } from '../users/users.service.js';
import type { PublicUser } from '../users/users.repository.js';
import {
  ACCOUNT_REQUEST_REPOSITORY,
} from './repository.token.js';
import type {
  AccountRequestRecord,
  AccountRequestRepository,
} from './account-requests.repository.js';
import {
  AccountRequestSchema,
  RejectAccountRequestSchema,
} from './account-requests.validation.js';

export type AccountRequestApproval = {
  request: AccountRequestRecord;
  account: PublicUser;
  temporaryPassword: string;
};

@Injectable()
export class AccountRequestsService {
  constructor(
    @Inject(ACCOUNT_REQUEST_REPOSITORY)
    private readonly repository: AccountRequestRepository,
    private readonly usersService: UsersService,
  ) {}

  async submitRequest(raw: unknown): Promise<{ requestId: string }> {
    const parsed = AccountRequestSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const data = parsed.data;
    const email = data.email.trim().toLowerCase();

    const existingUser = await this.usersService.findRecordByEmail(email);
    if (existingUser) {
      throw new ConflictException('An account with this email already exists.');
    }

    const requests = await this.repository.list();
    if (
      requests.some(
        (request) => request.status === 'pending' && request.email.toLowerCase() === email,
      )
    ) {
      throw new ConflictException(
        'A request for this email is already waiting for review.',
      );
    }

    const now = new Date().toISOString();
    const record: AccountRequestRecord = {
      id: `req_${randomUUID().replace(/-/g, '').slice(0, 12)}`,
      fullName: data.fullName.trim(),
      email,
      phone: data.phone,
      requestedRole: data.requestedRole,
      ...(data.organization ? { organization: data.organization.trim() } : {}),
      reason: data.reason.trim(),
      status: 'pending',
      createdAt: now,
    };

    await this.repository.create(record);
    return { requestId: record.id };
  }

  async listRequests(): Promise<AccountRequestRecord[]> {
    const requests = await this.repository.list();
    return [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async approveRequest(id: string, actor: AuthenticatedUser): Promise<AccountRequestApproval> {
    const request = await this.repository.findById(id);
    if (!request) throw new NotFoundException('Account request not found.');
    if (request.status !== 'pending') {
      throw new ConflictException('This request has already been reviewed.');
    }

    // The generated temporary password is returned once to the SuperAdmin and never stored.
    const temporaryPassword = generateTemporaryPassword();
    let account: PublicUser;
    try {
      account = await this.usersService.createManagedUser({
        name: request.fullName,
        email: request.email,
        phone: request.phone,
        role: request.requestedRole,
        password: temporaryPassword,
        organization: request.organization,
        sourceRequestId: request.id,
        mustChangePassword: true,
      });
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      console.error('[approveAccountRequest]', error);
      throw new InternalServerErrorException(
        'We could not create the account right now. Please try again.',
      );
    }

    const now = new Date().toISOString();
    const updated = await this.repository.update(id, {
      status: 'approved',
      reviewedAt: now,
      reviewedBy: actor.id,
      createdUserId: account.id,
    });
    if (!updated) throw new NotFoundException('Account request not found.');

    return {
      request: updated,
      account: { ...account, mustChangePassword: true },
      temporaryPassword,
    };
  }

  async rejectRequest(
    id: string,
    raw: unknown,
    actor: AuthenticatedUser,
  ): Promise<AccountRequestRecord> {
    const parsed = RejectAccountRequestSchema.safeParse(raw ?? {});
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Please check the rejection note and try again.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const request = await this.repository.findById(id);
    if (!request) throw new NotFoundException('Account request not found.');
    if (request.status !== 'pending') {
      throw new ConflictException('This request has already been reviewed.');
    }

    const updated = await this.repository.update(id, {
      status: 'rejected',
      reviewedAt: new Date().toISOString(),
      reviewedBy: actor.id,
      ...(parsed.data.note ? { reviewNote: parsed.data.note } : {}),
    });
    if (!updated) throw new NotFoundException('Account request not found.');
    return updated;
  }
}
