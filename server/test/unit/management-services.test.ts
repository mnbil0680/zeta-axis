import type { HttpException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthenticatedUser } from "../../src/auth/auth.types.js";
import { permissionsForRole, type Role } from "../../src/auth/permissions.js";
import type { CatalogService } from "../../src/catalog/catalog.service.js";
import type {
  OrderRepository,
  TrackedOrder,
} from "../../src/orders/orders.repository.js";
import { OrdersService } from "../../src/orders/orders.service.js";
import type {
  ServiceRequestRecord,
  ServiceRequestRepository,
} from "../../src/requests/requests.repository.js";
import { RequestsService } from "../../src/requests/requests.service.js";

function userFor(role: Role, email = "user@example.com"): AuthenticatedUser {
  return {
    id: `usr_${role}`,
    name: role,
    email,
    role,
    status: "active",
    mustChangePassword: false,
    isFixedSuperAdmin: role === "SuperAdmin",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    permissions: permissionsForRole(role),
  };
}

function order(orderId: string, email?: string): TrackedOrder {
  return {
    orderId,
    submissionId: orderId,
    createdAt: "2026-01-01T00:00:00.000Z",
    orderType: "ready_made",
    customer: { name: "Customer", phone: "01000000000", ...(email ? { email } : {}) },
    address: { governorate: "Cairo", city: "New Cairo", line: "Street" },
    paymentMethod: "cod",
    lines: [],
    subtotal: 0,
    shipping: 0,
    total: 0,
    itemsSummary: "",
    etaDate: "2026-01-05T00:00:00.000Z",
    status: "received",
    timestamps: {},
  };
}

function requestRecord(requestId: string, email?: string): ServiceRequestRecord {
  return {
    requestId,
    submissionId: requestId,
    createdAt: "2026-01-01T00:00:00.000Z",
    serviceId: "printing",
    requestType: "service",
    name: "Customer",
    phone: "01000000000",
    ...(email ? { email } : {}),
    description: "A valid description for the request.",
    status: "new",
  };
}

async function captureError(promise: Promise<unknown>): Promise<HttpException> {
  try {
    await promise;
  } catch (error) {
    return error as HttpException;
  }
  throw new Error("Expected the service call to reject");
}

const orders = [
  order("ZA-FIRST", "  OWNER@Example.com "),
  order("ZA-SECOND", "other@example.com"),
  order("ZA-NO-EMAIL"),
];

let orderRepository: {
  list: ReturnType<typeof vi.fn>;
  findForTracking: ReturnType<typeof vi.fn>;
  updateStatus: ReturnType<typeof vi.fn>;
};
let ordersService: OrdersService;

let requests = [requestRecord("REQ-1", "owner@example.com"), requestRecord("REQ-2", "other@example.com")];
let requestRepository: {
  list: ReturnType<typeof vi.fn>;
  updateStatus: ReturnType<typeof vi.fn>;
};
let requestsService: RequestsService;

beforeEach(() => {
  orderRepository = {
    list: vi.fn().mockResolvedValue(orders),
    findForTracking: vi.fn(async (orderId: string) =>
      orders.find((entry) => entry.orderId === orderId) ?? null,
    ),
    updateStatus: vi.fn(async (orderId: string, status: TrackedOrder["status"]) => ({
      ...(orders.find((entry) => entry.orderId === orderId) as TrackedOrder),
      status,
    })),
  };
  ordersService = new OrdersService(
    {} as CatalogService,
    orderRepository as unknown as OrderRepository,
  );

  requests = [
    requestRecord("REQ-1", "owner@example.com"),
    requestRecord("REQ-2", "other@example.com"),
  ];
  requestRepository = {
    list: vi.fn(async () => requests),
    updateStatus: vi.fn(async (requestId: string, status: ServiceRequestRecord["status"]) => ({
      ...(requests.find((entry) => entry.requestId === requestId) as ServiceRequestRecord),
      status,
    })),
  };
  requestsService = new RequestsService(
    {} as CatalogService,
    requestRepository as unknown as ServiceRequestRepository,
  );
});

describe("role-scoped order management", () => {
  it("returns every order to roles with read_all", async () => {
    await expect(ordersService.listOrders(userFor("Supplier"))).resolves.toEqual(orders);
    await expect(ordersService.listOrders(userFor("PrintVendor"))).resolves.toEqual(orders);
    await expect(ordersService.listOrders(userFor("Delivery"))).resolves.toEqual(orders);
    await expect(ordersService.listOrders(userFor("Admin"))).resolves.toEqual(orders);
  });

  it("returns only orders matching a user's email for the User role", async () => {
    const matched = await ordersService.listOrders(
      userFor("User", " Owner@Example.com "),
    );
    expect(matched.map((entry) => entry.orderId)).toEqual(["ZA-FIRST"]);

    const none = await ordersService.listOrders(userFor("User", "nobody@example.com"));
    expect(none).toEqual([]);
  });

  it("validates order status updates before loading orders", async () => {
    const error = await captureError(
      ordersService.updateOrderStatus("ZA-FIRST", { status: "bad" }, userFor("Admin")),
    );
    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({
      message: "Choose a valid order status.",
      fieldErrors: { status: expect.any(Array) },
    });
    expect(orderRepository.findForTracking).not.toHaveBeenCalled();
  });

  it("enforces status transitions by role", async () => {
    const admin = await ordersService.updateOrderStatus(
      "ZA-FIRST",
      { status: "delivered" },
      userFor("Admin"),
    );
    expect(admin.status).toBe("delivered");

    const printVendor = await ordersService.updateOrderStatus(
      "ZA-FIRST",
      { status: "quality_check" },
      userFor("PrintVendor"),
    );
    expect(printVendor.status).toBe("quality_check");

    const delivery = await ordersService.updateOrderStatus(
      "ZA-FIRST",
      { status: "out_for_delivery" },
      userFor("Delivery"),
    );
    expect(delivery.status).toBe("out_for_delivery");

    const supplierDenied = await captureError(
      ordersService.updateOrderStatus(
        "ZA-FIRST",
        { status: "in_production" },
        userFor("Supplier"),
      ),
    );
    expect(supplierDenied.getStatus()).toBe(403);

    const vendorDenied = await captureError(
      ordersService.updateOrderStatus(
        "ZA-FIRST",
        { status: "out_for_delivery" },
        userFor("PrintVendor"),
      ),
    );
    expect(vendorDenied.getStatus()).toBe(403);

    const deliveryDenied = await captureError(
      ordersService.updateOrderStatus(
        "ZA-FIRST",
        { status: "in_production" },
        userFor("Delivery"),
      ),
    );
    expect(deliveryDenied.getStatus()).toBe(403);

    const moderatorDenied = await captureError(
      ordersService.updateOrderStatus(
        "ZA-FIRST",
        { status: "in_production" },
        userFor("Moderator"),
      ),
    );
    expect(moderatorDenied.getStatus()).toBe(403);
  });

  it("returns 404 for missing orders and disappearing updates", async () => {
    const missing = await captureError(
      ordersService.updateOrderStatus(
        "ZA-MISSING",
        { status: "in_production" },
        userFor("Admin"),
      ),
    );
    expect(missing.getStatus()).toBe(404);

    orderRepository.updateStatus.mockResolvedValueOnce(null);
    const disappeared = await captureError(
      ordersService.updateOrderStatus(
        "ZA-FIRST",
        { status: "in_production" },
        userFor("Admin"),
      ),
    );
    expect(disappeared.getStatus()).toBe(404);
  });
});

describe("role-scoped service request management", () => {
  it("filters requests by role visibility", async () => {
    await expect(requestsService.listServiceRequests(userFor("Admin"))).resolves.toEqual(
      requests,
    );
    await expect(
      requestsService.listServiceRequests(userFor("Moderator")),
    ).resolves.toEqual(requests);

    const own = await requestsService.listServiceRequests(
      userFor("User", "OWNER@example.com"),
    );
    expect(own.map((request) => request.requestId)).toEqual(["REQ-1"]);

    const supplierDenied = await captureError(
      requestsService.listServiceRequests(userFor("Supplier")),
    );
    expect(supplierDenied.getStatus()).toBe(403);
    const vendorDenied = await captureError(
      requestsService.listServiceRequests(userFor("PrintVendor")),
    );
    expect(vendorDenied.getStatus()).toBe(403);
    const deliveryDenied = await captureError(
      requestsService.listServiceRequests(userFor("Delivery")),
    );
    expect(deliveryDenied.getStatus()).toBe(403);
  });

  it("restricts status updates to Admin, Moderator and SuperAdmin", async () => {
    for (const role of ["Admin", "Moderator", "SuperAdmin"] as const) {
      const updated = await requestsService.updateServiceRequestStatus(
        "REQ-1",
        { status: "in_review" },
        userFor(role),
      );
      expect(updated.status).toBe("in_review");
    }

    for (const role of ["Supplier", "PrintVendor", "Delivery", "User"] as const) {
      const denied = await captureError(
        requestsService.updateServiceRequestStatus(
          "REQ-1",
          { status: "in_review" },
          userFor(role),
        ),
      );
      expect(denied.getStatus()).toBe(403);
    }
  });

  it("validates service request updates and handles missing records", async () => {
    const invalid = await captureError(
      requestsService.updateServiceRequestStatus(
        "REQ-1",
        { status: "invalid" },
        userFor("Admin"),
      ),
    );
    expect(invalid.getStatus()).toBe(400);
    expect(invalid.getResponse()).toMatchObject({
      message: "Choose a valid request status.",
      fieldErrors: { status: expect.any(Array) },
    });

    const missing = await captureError(
      requestsService.updateServiceRequestStatus(
        "REQ-MISSING",
        { status: "closed" },
        userFor("Admin"),
      ),
    );
    expect(missing.getStatus()).toBe(404);

    requestRepository.updateStatus.mockResolvedValueOnce(null);
    const disappeared = await captureError(
      requestsService.updateServiceRequestStatus(
        "REQ-1",
        { status: "closed" },
        userFor("Admin"),
      ),
    );
    expect(disappeared.getStatus()).toBe(404);
  });
});
