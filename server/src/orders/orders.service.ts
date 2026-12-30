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
import { orderIdFromSubmission } from '../common/ids.js';
import { normalisePhone } from '../common/phone.js';
import { STATUSES, STATUS_META, buildTimeline, type OrderStatus, type TimelineStep } from '../common/status.js';
import {
  CheckoutSchema,
  fieldErrorsFrom,
  type FormFieldErrors,
} from '../common/validation/checkout.js';
import { OrderLookupSchema } from '../common/validation/lookup.js';
import { ORDER_REPOSITORY } from './repository.token.js';
import {
  linesFromPricedCart,
  summariseLines,
  type NewOrder,
  type OrderRepository,
  type TrackedOrder,
} from './orders.repository.js';
import { OrderError, orderErrorMessage, priceCart } from './pricing.js';
import { signOrderToken, verifyOrderToken } from './tokens.js';
import { UpdateOrderStatusSchema } from './orders.validation.js';

export interface OrderTrackingResponse {
  order: TrackedOrder;
  trackingToken: string;
  timeline: TimelineStep[];
  statusMeta: (typeof STATUS_META)[OrderStatus];
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly catalogService: CatalogService,
    @Inject(ORDER_REPOSITORY) private readonly orderRepository: OrderRepository,
  ) {}

  async submitOrder(raw: unknown): Promise<{ orderId: string; token: string }> {
    const parsed = CheckoutSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const data = parsed.data;

    // Honeypot + minimum fill time are cheap bot heuristics.
    if (Date.now() - data.openedAt < 3000) {
      throw new BadRequestException({
        message: 'Please take a moment to review your order, then try again.',
      });
    }

    let orderId: string;
    try {
      const catalog = await this.catalogService.getCatalog();
      const priced = priceCart(data.items, catalog, data.governorate);
      orderId = orderIdFromSubmission(data.submissionId);

      const exists = await this.orderRepository.exists(orderId);
      if (!exists) {
        const rate = catalog.shipping.find((entry) => entry.governorate === data.governorate);
        const eta = new Date();
        eta.setDate(eta.getDate() + (rate?.etaMaxDays ?? 7));
        const lines = linesFromPricedCart(priced);
        const orderType = data.items.some((item) => {
          const product = catalog.products.find((candidate) => candidate.id === item.productId);
          return product?.isCustomizable;
        })
          ? 'custom'
          : 'ready_made';

        const order: NewOrder = {
          orderId,
          submissionId: data.submissionId,
          createdAt: new Date().toISOString(),
          orderType,
          customer: {
            name: data.name,
            phone: data.phone,
            email: data.email || undefined,
          },
          address: {
            governorate: data.governorate,
            city: data.city,
            line: data.address,
            notes: data.notes || undefined,
          },
          paymentMethod: 'cod',
          lines,
          subtotal: priced.subtotal,
          shipping: priced.shipping,
          total: priced.total,
          itemsSummary: summariseLines(lines),
          etaDate: eta.toISOString(),
        };

        await this.orderRepository.create(order);
      }
    } catch (error) {
      if (error instanceof OrderError) {
        throw new BadRequestException({
          message: orderErrorMessage(error.code, error.detail),
          code: error.code,
        });
      }
      console.error('[submitOrder]', error);
      throw new InternalServerErrorException({
        message: 'We could not place your order right now. Please try again in a moment.',
      });
    }

    return { orderId, token: signOrderToken(orderId) };
  }

  async lookupOrder(raw: unknown): Promise<{ orderId: string; token: string }> {
    const parsed = OrderLookupSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: parsed.error.issues[0]?.message ?? 'Please check your details and try again.',
      });
    }

    const order = await this.orderRepository.findForTracking(parsed.data.orderId);
    const matches =
      order && normalisePhone(order.customer.phone) === normalisePhone(parsed.data.phone);

    if (!order || !matches) {
      throw new NotFoundException({
        message:
          'We could not find an order with those details. Check the order ID and the mobile number used at checkout.',
      });
    }

    return { orderId: order.orderId, token: signOrderToken(order.orderId) };
  }

  async getTracking(orderId: string, token?: string): Promise<OrderTrackingResponse> {
    if (!verifyOrderToken(orderId, token)) {
      throw new NotFoundException('Order not found');
    }

    const order = await this.orderRepository.findForTracking(orderId);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return {
      order,
      trackingToken: signOrderToken(order.orderId),
      timeline: buildTimeline(order.orderType, order.status, order.timestamps),
      statusMeta: STATUS_META[order.status],
    };
  }

  async listOrders(user: AuthenticatedUser): Promise<TrackedOrder[]> {
    if (!hasPermission(user.role, 'orders:read')) {
      throw new ForbiddenException('You do not have permission to view orders.');
    }
    const orders = await this.orderRepository.list();
    if (hasPermission(user.role, 'orders:read_all')) return orders;
    if (!hasPermission(user.role, 'orders:read_own')) return [];
    const email = user.email.trim().toLowerCase();
    return orders.filter(
      (order) => order.customer.email?.trim().toLowerCase() === email,
    );
  }

  async updateOrderStatus(
    orderId: string,
    raw: unknown,
    user: AuthenticatedUser,
  ): Promise<TrackedOrder> {
    const parsed = UpdateOrderStatusSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Choose a valid order status.',
        fieldErrors: fieldErrorsFrom(parsed.error) as FormFieldErrors,
      });
    }

    const allowed = this.allowedStatusesFor(user);
    if (!allowed.includes(parsed.data.status)) {
      throw new ForbiddenException('Your role cannot set this order status.');
    }

    const order = await this.orderRepository.findForTracking(orderId);
    if (!order) throw new NotFoundException('Order not found.');

    const updated = await this.orderRepository.updateStatus(
      orderId,
      parsed.data.status,
      new Date().toISOString(),
    );
    if (!updated) throw new NotFoundException('Order not found.');
    return updated;
  }

  private allowedStatusesFor(user: AuthenticatedUser): OrderStatus[] {
    if (hasPermission(user.role, 'orders:update')) return [...STATUSES];
    if (hasPermission(user.role, 'orders:update_production')) {
      return ['design_approved', 'in_production', 'quality_check'];
    }
    if (hasPermission(user.role, 'orders:update_delivery')) {
      return ['out_for_delivery', 'delivered', 'completed'];
    }
    return [];
  }
}
