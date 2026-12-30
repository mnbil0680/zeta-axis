import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { hasPermission } from '../auth/permissions.js';
import { CatalogService } from '../catalog/catalog.service.js';
import { requestIdFromSubmission } from '../common/ids.js';
import {
  fieldErrorsFrom,
  type FormFieldErrors,
} from '../common/validation/checkout.js';
import { ServiceRequestSchema } from '../common/validation/service.js';
import { REQUEST_REPOSITORY } from './repository.token.js';
import type {
  ServiceRequestRecord,
  ServiceRequestRepository,
} from './requests.repository.js';
import { UpdateServiceRequestStatusSchema } from './requests.validation.js';

@Injectable()
export class RequestsService {
  constructor(
    private readonly catalogService: CatalogService,
    @Inject(REQUEST_REPOSITORY) private readonly requestRepository: ServiceRequestRepository,
  ) {}

  async submitServiceRequest(raw: unknown): Promise<{ requestId: string }> {
    const parsed = ServiceRequestSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const data = parsed.data;

    if (Date.now() - data.openedAt < 3000) {
      throw new BadRequestException({
        message: 'Please take a moment to review, then try again.',
      });
    }

    try {
      const services = await this.catalogService.getServices();
      const service = services.find((entry) => entry.id === data.serviceId);
      if (!service) {
        throw new BadRequestException({ message: 'That service is no longer available.' });
      }

      const requestId = requestIdFromSubmission(data.submissionId);
      await this.requestRepository.create({
        requestId,
        submissionId: data.submissionId,
        createdAt: new Date().toISOString(),
        serviceId: data.serviceId,
        requestType: data.requestType,
        name: data.name,
        phone: data.phone,
        email: data.email || undefined,
        quantity: data.quantity,
        description: data.description,
        status: 'new',
      });

      return { requestId };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      console.error('[submitServiceRequest]', error);
      throw new InternalServerErrorException({
        message: 'We could not submit your request right now. Please try again in a moment.',
      });
    }
  }

  async listServiceRequests(user: AuthenticatedUser): Promise<ServiceRequestRecord[]> {
    if (!hasPermission(user.role, 'service_requests:read')) {
      throw new ForbiddenException('You do not have permission to view service requests.');
    }
    const requests = await this.requestRepository.list();
    if (hasPermission(user.role, 'service_requests:read_all')) return requests;
    if (!hasPermission(user.role, 'service_requests:read_own')) return [];
    const email = user.email.trim().toLowerCase();
    return requests.filter(
      (request) => request.email?.trim().toLowerCase() === email,
    );
  }

  async updateServiceRequestStatus(
    requestId: string,
    raw: unknown,
    user: AuthenticatedUser,
  ): Promise<ServiceRequestRecord> {
    if (!hasPermission(user.role, 'service_requests:update')) {
      throw new ForbiddenException('Your role cannot update service requests.');
    }
    const parsed = UpdateServiceRequestStatusSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Choose a valid request status.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const requests = await this.requestRepository.list();
    if (!requests.some((request) => request.requestId === requestId)) {
      throw new NotFoundException('Service request not found.');
    }
    const updated = await this.requestRepository.updateStatus(
      requestId,
      parsed.data.status,
    );
    if (!updated) throw new NotFoundException('Service request not found.');
    return updated;
  }
}
