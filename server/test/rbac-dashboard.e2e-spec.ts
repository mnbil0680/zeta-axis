import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { randomUUID } from "node:crypto";
import request from "supertest";
import type { App } from "supertest/types.js";
import { AppModule } from "../src/app.module.js";
import {
  DEFAULT_SUPERADMIN_EMAIL,
  DEFAULT_SUPERADMIN_PASSWORD,
} from "../src/auth/auth.constants.js";
import type { Role } from "../src/auth/permissions.js";
import { setupSwagger } from "../src/swagger.js";

function uniqueEmail(prefix: string): string {
  return `${prefix.toLowerCase()}-${randomUUID().slice(0, 8)}@zetaaxis.com`;
}

type Session = {
  email: string;
  token: string;
  user: { id: string; email: string; role: Role };
};

const USER_PASSWORD = "StrongPass123";

describe("RBAC orders, service requests and dashboard (e2e)", () => {
  let app: INestApplication<App>;

  const http = () => request(app.getHttpServer());

  async function superAdminToken(): Promise<string> {
    const response = await http()
      .post("/api/auth/login")
      .send({
        email: DEFAULT_SUPERADMIN_EMAIL,
        password: DEFAULT_SUPERADMIN_PASSWORD,
      })
      .expect(200);
    return response.body.accessToken as string;
  }

  async function createSession(
    superToken: string,
    role: Role,
    email = uniqueEmail(role),
  ): Promise<Session> {
    await http()
      .post("/api/users")
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        name: `${role} Tester`,
        email,
        phone: "",
        role,
        password: USER_PASSWORD,
      })
      .expect(201);
    const login = await http()
      .post("/api/auth/login")
      .send({ email, password: USER_PASSWORD })
      .expect(200);
    return {
      email,
      token: login.body.accessToken as string,
      user: login.body.user,
    };
  }

  async function submitOrder(email: string): Promise<string> {
    const response = await http()
      .post("/api/orders")
      .send({
        submissionId: randomUUID(),
        name: "Order Tester",
        phone: "01000000000",
        email,
        governorate: "Cairo",
        city: "New Cairo",
        address: "12 Test Street, Building 4",
        notes: "",
        paymentMethod: "cod",
        honeypot: "",
        openedAt: Date.now() - 5000,
        items: [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 1 }],
      })
      .expect(201);
    return response.body.orderId as string;
  }

  async function submitServiceRequest(email: string): Promise<string> {
    const response = await http()
      .post("/api/service-requests")
      .send({
        submissionId: randomUUID(),
        serviceId: "printing",
        requestType: "service",
        name: "Request Tester",
        phone: "01000000000",
        email,
        quantity: 10,
        description: "Ten shirts with a two colour front print.",
        honeypot: "",
        openedAt: Date.now() - 5000,
      })
      .expect(201);
    return response.body.requestId as string;
  }

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix("api");
    setupSwagger(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it("scopes order visibility and enforces role-based status transitions", async () => {
    const superToken = await superAdminToken();
    const owner = await createSession(superToken, "User", uniqueEmail("order-owner"));
    const otherUser = await createSession(superToken, "User");
    const supplier = await createSession(superToken, "Supplier");
    const printVendor = await createSession(superToken, "PrintVendor");
    const delivery = await createSession(superToken, "Delivery");
    const moderator = await createSession(superToken, "Moderator");
    const admin = await createSession(superToken, "Admin");

    const orderId = await submitOrder(owner.email);

    const ownerOrders = await http()
      .get("/api/orders")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    expect(ownerOrders.body.map((order: { orderId: string }) => order.orderId)).toEqual([
      orderId,
    ]);

    const otherOrders = await http()
      .get("/api/orders")
      .set("Authorization", `Bearer ${otherUser.token}`)
      .expect(200);
    expect(otherOrders.body).toEqual([]);

    for (const session of [supplier, printVendor, delivery, moderator, admin]) {
      const listed = await http()
        .get("/api/orders")
        .set("Authorization", `Bearer ${session.token}`)
        .expect(200);
      expect(listed.body.map((order: { orderId: string }) => order.orderId)).toContain(
        orderId,
      );
    }

    await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${supplier.token}`)
      .send({ status: "in_production" })
      .expect(403);
    await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${moderator.token}`)
      .send({ status: "in_production" })
      .expect(403);
    await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ status: "in_production" })
      .expect(403);

    const production = await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${printVendor.token}`)
      .send({ status: "in_production" })
      .expect(200);
    expect(production.body.status).toBe("in_production");
    await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${printVendor.token}`)
      .send({ status: "out_for_delivery" })
      .expect(403);

    await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${delivery.token}`)
      .send({ status: "in_production" })
      .expect(403);
    const outForDelivery = await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${delivery.token}`)
      .send({ status: "out_for_delivery" })
      .expect(200);
    expect(outForDelivery.body.status).toBe("out_for_delivery");

    const delivered = await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ status: "delivered" })
      .expect(200);
    expect(delivered.body.status).toBe("delivered");

    await http()
      .patch(`/api/orders/${orderId}/status`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ status: "not-a-status" })
      .expect(400);
    await http()
      .patch("/api/orders/ZA-MISSING/status")
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ status: "delivered" })
      .expect(404);
  });

  it("scopes service requests and returns permission-aware dashboard summaries", async () => {
    const superToken = await superAdminToken();
    const owner = await createSession(superToken, "User", uniqueEmail("request-owner"));
    const otherUser = await createSession(superToken, "User");
    const admin = await createSession(superToken, "Admin");
    const moderator = await createSession(superToken, "Moderator");
    const supplier = await createSession(superToken, "Supplier");
    const printVendor = await createSession(superToken, "PrintVendor");
    const delivery = await createSession(superToken, "Delivery");

    const ownerRequest = await submitServiceRequest(owner.email);
    const otherRequest = await submitServiceRequest(otherUser.email);

    const ownList = await http()
      .get("/api/service-requests")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    expect(ownList.body.map((entry: { requestId: string }) => entry.requestId)).toEqual([
      ownerRequest,
    ]);

    const otherList = await http()
      .get("/api/service-requests")
      .set("Authorization", `Bearer ${otherUser.token}`)
      .expect(200);
    expect(otherList.body.map((entry: { requestId: string }) => entry.requestId)).toEqual([
      otherRequest,
    ]);

    for (const session of [admin, moderator]) {
      const listed = await http()
        .get("/api/service-requests")
        .set("Authorization", `Bearer ${session.token}`)
        .expect(200);
      expect(
        listed.body.map((entry: { requestId: string }) => entry.requestId),
      ).toEqual(expect.arrayContaining([ownerRequest, otherRequest]));
    }

    for (const session of [supplier, printVendor, delivery]) {
      await http()
        .get("/api/service-requests")
        .set("Authorization", `Bearer ${session.token}`)
        .expect(403);
    }

    const adminUpdate = await http()
      .patch(`/api/service-requests/${ownerRequest}/status`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ status: "in_review" })
      .expect(200);
    expect(adminUpdate.body.status).toBe("in_review");

    const moderatorUpdate = await http()
      .patch(`/api/service-requests/${otherRequest}/status`)
      .set("Authorization", `Bearer ${moderator.token}`)
      .send({ status: "contacted" })
      .expect(200);
    expect(moderatorUpdate.body.status).toBe("contacted");

    for (const session of [supplier, printVendor, delivery, owner]) {
      await http()
        .patch(`/api/service-requests/${ownerRequest}/status`)
        .set("Authorization", `Bearer ${session.token}`)
        .send({ status: "closed" })
        .expect(403);
    }

    await http()
      .patch(`/api/service-requests/${ownerRequest}/status`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ status: "not-a-status" })
      .expect(400);
    await http()
      .patch("/api/service-requests/REQ-MISSING/status")
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ status: "closed" })
      .expect(404);

    const superSummary = await http()
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    expect(superSummary.body.orders).not.toBeNull();
    expect(superSummary.body.serviceRequests).not.toBeNull();
    expect(superSummary.body.users).toMatchObject({
      total: expect.any(Number),
      active: expect.any(Number),
      suspended: expect.any(Number),
      pendingRequests: expect.any(Number),
    });

    const adminSummary = await http()
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${admin.token}`)
      .expect(200);
    expect(adminSummary.body.orders).not.toBeNull();
    expect(adminSummary.body.serviceRequests).not.toBeNull();
    expect(adminSummary.body.users).toBeNull();

    const supplierSummary = await http()
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${supplier.token}`)
      .expect(200);
    expect(supplierSummary.body.orders).not.toBeNull();
    expect(supplierSummary.body.serviceRequests).toBeNull();
    expect(supplierSummary.body.users).toBeNull();

    const ownerSummary = await http()
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    expect(ownerSummary.body.orders).toEqual({ total: 0, active: 0, delivered: 0 });
    expect(ownerSummary.body.serviceRequests).toEqual({ total: 1, open: 1 });
    expect(ownerSummary.body.users).toBeNull();

    await http().get("/api/dashboard/summary").expect(401);
  });
});
