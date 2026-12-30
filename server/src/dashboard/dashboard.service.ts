import { Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { hasPermission } from '../auth/permissions.js';
import { AccountRequestsService } from '../account-requests/account-requests.service.js';
import { OrdersService } from '../orders/orders.service.js';
import { RequestsService } from '../requests/requests.service.js';
import { UsersService } from '../users/users.service.js';

export type DashboardSummary = {
  orders: { total: number; active: number; delivered: number } | null;
  serviceRequests: { total: number; open: number } | null;
  users: {
    total: number;
    active: number;
    suspended: number;
    pendingRequests: number;
  } | null;
};

@Injectable()
export class DashboardService {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly requestsService: RequestsService,
    private readonly usersService: UsersService,
    private readonly accountRequestsService: AccountRequestsService,
  ) {}

  async getSummary(user: AuthenticatedUser): Promise<DashboardSummary> {
    const canReadOrders = hasPermission(user.role, 'orders:read');
    const canReadRequests = hasPermission(user.role, 'service_requests:read');
    const canManageUsers = hasPermission(user.role, 'users:manage');

    const [orders, serviceRequests, users, accountRequests] = await Promise.all([
      canReadOrders ? this.ordersService.listOrders(user) : Promise.resolve(null),
      canReadRequests ? this.requestsService.listServiceRequests(user) : Promise.resolve(null),
      canManageUsers ? this.usersService.listUsers() : Promise.resolve(null),
      canManageUsers
        ? this.accountRequestsService.listRequests()
        : Promise.resolve(null),
    ]);

    const deliveredStatuses = new Set(['delivered', 'completed']);
    const inactiveStatuses = new Set(['delivered', 'completed', 'cancelled']);

    return {
      orders: orders
        ? {
            total: orders.length,
            active: orders.filter((order) => !inactiveStatuses.has(order.status)).length,
            delivered: orders.filter((order) => deliveredStatuses.has(order.status)).length,
          }
        : null,
      serviceRequests: serviceRequests
        ? {
            total: serviceRequests.length,
            open: serviceRequests.filter((request) => request.status !== 'closed').length,
          }
        : null,
      users: users
        ? {
            total: users.length,
            active: users.filter((account) => account.status === 'active').length,
            suspended: users.filter((account) => account.status === 'suspended').length,
            pendingRequests:
              accountRequests?.filter((request) => request.status === 'pending').length ?? 0,
          }
        : null,
    };
  }
}
