import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthenticatedUser } from "../../src/auth/auth.types.js";
import { permissionsForRole, type Role } from "../../src/auth/permissions.js";
import type { AccountRequestRecord } from "../../src/account-requests/account-requests.repository.js";
import type { AccountRequestsService } from "../../src/account-requests/account-requests.service.js";
import type { TrackedOrder } from "../../src/orders/orders.repository.js";
import type { OrdersService } from "../../src/orders/orders.service.js";
import type { ServiceRequestRecord } from "../../src/requests/requests.repository.js";
import type { RequestsService } from "../../src/requests/requests.service.js";
import type { PublicUser } from "../../src/users/users.repository.js";
import type { UsersService } from "../../src/users/users.service.js";
import { DashboardService } from "../../src/dashboard/dashboard.service.js";

function userFor(role: Role): AuthenticatedUser {
  return {
    id: `usr_${role}`,
    name: role,
    email: `${role.toLowerCase()}@zetaaxis.com`,
    role,
    status: "active",
    mustChangePassword: false,
    isFixedSuperAdmin: role === "SuperAdmin",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    permissions: permissionsForRole(role),
  };
}

function order(status: TrackedOrder["status"]): TrackedOrder {
  return {
    orderId: "ZA-TEST",
    submissionId: "submission",
    createdAt: "2026-01-01T00:00:00.000Z",
    orderType: "ready_made",
    customer: { name: "Customer", phone: "01000000000" },
    address: { governorate: "Cairo", city: "New Cairo", line: "Street" },
    paymentMethod: "cod",
    lines: [],
    subtotal: 0,
    shipping: 0,
    total: 0,
    itemsSummary: "",
    etaDate: "2026-01-05T00:00:00.000Z",
    status,
    timestamps: {},
  };
}

function serviceRequest(status: ServiceRequestRecord["status"]): ServiceRequestRecord {
  return {
    requestId: "REQ-TEST",
    submissionId: "submission",
    createdAt: "2026-01-01T00:00:00.000Z",
    serviceId: "printing",
    requestType: "service",
    name: "Customer",
    phone: "01000000000",
    description: "A valid description for a request.",
    status,
  };
}

function publicUser(status: PublicUser["status"]): PublicUser {
  return {
    id: "usr_test",
    name: "User",
    email: "user@zetaaxis.com",
    role: "User",
    status,
    mustChangePassword: false,
    isFixedSuperAdmin: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

function accountRequest(status: AccountRequestRecord["status"]): AccountRequestRecord {
  return {
    id: "req_test",
    fullName: "Mona Hassan",
    email: "mona@zetaaxis.com",
    phone: "01000000000",
    requestedRole: "Supplier",
    reason: "I supply custom blanks.",
    status,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

let ordersService: { listOrders: ReturnType<typeof vi.fn> };
let requestsService: { listServiceRequests: ReturnType<typeof vi.fn> };
let usersService: { listUsers: ReturnType<typeof vi.fn> };
let accountRequestsService: { listRequests: ReturnType<typeof vi.fn> };
let service: DashboardService;

beforeEach(() => {
  ordersService = {
    listOrders: vi.fn().mockResolvedValue([
      order("received"),
      order("delivered"),
      order("completed"),
      order("cancelled"),
    ]),
  };
  requestsService = {
    listServiceRequests: vi.fn().mockResolvedValue([
      serviceRequest("new"),
      serviceRequest("in_review"),
      serviceRequest("closed"),
    ]),
  };
  usersService = {
    listUsers: vi.fn().mockResolvedValue([
      publicUser("active"),
      publicUser("suspended"),
      publicUser("active"),
    ]),
  };
  accountRequestsService = {
    listRequests: vi.fn().mockResolvedValue([
      accountRequest("pending"),
      accountRequest("approved"),
      accountRequest("pending"),
      accountRequest("pending"),
    ]),
  };
  service = new DashboardService(
    ordersService as unknown as OrdersService,
    requestsService as unknown as RequestsService,
    usersService as unknown as UsersService,
    accountRequestsService as unknown as AccountRequestsService,
  );
});

describe("DashboardService", () => {
  it("returns counts for every module visible to SuperAdmin", async () => {
    const user = userFor("SuperAdmin");

    const summary = await service.getSummary(user);

    expect(ordersService.listOrders).toHaveBeenCalledWith(user);
    expect(requestsService.listServiceRequests).toHaveBeenCalledWith(user);
    expect(summary).toEqual({
      orders: { total: 4, active: 1, delivered: 2 },
      serviceRequests: { total: 3, open: 2 },
      users: { total: 3, active: 2, suspended: 1, pendingRequests: 3 },
    });
  });

  it("returns only order counts for supplier roles", async () => {
    const summary = await service.getSummary(userFor("Supplier"));

    expect(summary.orders).toEqual({ total: 4, active: 1, delivered: 2 });
    expect(summary.serviceRequests).toBeNull();
    expect(summary.users).toBeNull();
    expect(requestsService.listServiceRequests).not.toHaveBeenCalled();
    expect(usersService.listUsers).not.toHaveBeenCalled();
    expect(accountRequestsService.listRequests).not.toHaveBeenCalled();
  });

  it("returns order and service-request counts for regular users", async () => {
    const user = userFor("User");

    const summary = await service.getSummary(user);

    expect(summary.orders).toEqual({ total: 4, active: 1, delivered: 2 });
    expect(summary.serviceRequests).toEqual({ total: 3, open: 2 });
    expect(summary.users).toBeNull();
    expect(ordersService.listOrders).toHaveBeenCalledWith(user);
    expect(requestsService.listServiceRequests).toHaveBeenCalledWith(user);
  });

  it("handles empty lists and missing account requests safely", async () => {
    ordersService.listOrders.mockResolvedValue([]);
    requestsService.listServiceRequests.mockResolvedValue([]);
    usersService.listUsers.mockResolvedValue([]);
    accountRequestsService.listRequests.mockResolvedValue(null);

    await expect(service.getSummary(userFor("SuperAdmin"))).resolves.toEqual({
      orders: { total: 0, active: 0, delivered: 0 },
      serviceRequests: { total: 0, open: 0 },
      users: { total: 0, active: 0, suspended: 0, pendingRequests: 0 },
    });
  });
});
