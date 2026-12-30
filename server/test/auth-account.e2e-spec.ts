import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { randomUUID } from "node:crypto";
import request from "supertest";
import type { App } from "supertest/types.js";
import { AppModule } from "../src/app.module.js";
import {
  DEFAULT_SUPERADMIN_EMAIL,
  DEFAULT_SUPERADMIN_PASSWORD,
  SUPERADMIN_ID,
} from "../src/auth/auth.constants.js";
import { setupSwagger } from "../src/swagger.js";

function uniqueEmail(prefix: string): string {
  return `${prefix.toLowerCase()}-${randomUUID().slice(0, 8)}@zetaaxis.com`;
}

describe("Auth, users and account requests (e2e)", () => {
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

  function login(email: string, password: string) {
    return http().post("/api/auth/login").send({ email, password });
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

  it("seeds exactly one protected SuperAdmin and issues bearer tokens", async () => {
    const token = await superAdminToken();

    await http().get("/api/users").expect(401);
    await http()
      .get("/api/auth/me")
      .set("Authorization", "Bearer not-a-token")
      .expect(401);
    await login(DEFAULT_SUPERADMIN_EMAIL, "wrong-password").expect(401);

    const me = await http()
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(me.body).toMatchObject({
      id: SUPERADMIN_ID,
      email: DEFAULT_SUPERADMIN_EMAIL,
      role: "SuperAdmin",
      status: "active",
      isFixedSuperAdmin: true,
      mustChangePassword: false,
    });
    expect(me.body.permissions).toEqual(
      expect.arrayContaining([
        "users:manage",
        "account_requests:review",
        "orders:update",
        "service_requests:update",
      ]),
    );

    const users = await http()
      .get("/api/users")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(users.body.filter((user: { role: string }) => user.role === "SuperAdmin")).toHaveLength(
      1,
    );
    expect(users.body[0]).not.toHaveProperty("passwordHash");

    const createSecondSuperAdmin = await http()
      .post("/api/users")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Second SuperAdmin",
        email: uniqueEmail("second-superadmin"),
        phone: "",
        role: "SuperAdmin",
        password: "StrongPass123",
      })
      .expect(400);
    expect(createSecondSuperAdmin.body.fieldErrors.role).toBeDefined();

    await http()
      .patch(`/api/users/${SUPERADMIN_ID}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "suspended" })
      .expect(403);
  });

  it("lets only SuperAdmin create accounts and manage suspended users", async () => {
    const token = await superAdminToken();
    const adminEmail = uniqueEmail("admin");
    const created = await http()
      .post("/api/users")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Mona Admin",
        email: adminEmail,
        phone: "01000000000",
        role: "Admin",
        password: "StrongPass123",
      })
      .expect(201);
    expect(created.body).toMatchObject({
      name: "Mona Admin",
      email: adminEmail,
      role: "Admin",
      status: "active",
      mustChangePassword: false,
      isFixedSuperAdmin: false,
    });
    expect(created.body).not.toHaveProperty("passwordHash");

    await http()
      .post("/api/users")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Duplicate Mona",
        email: adminEmail.toUpperCase(),
        phone: "",
        role: "Admin",
        password: "StrongPass123",
      })
      .expect(409);

    const adminLogin = await login(adminEmail, "StrongPass123").expect(200);
    const adminToken = adminLogin.body.accessToken as string;
    await http()
      .get("/api/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(403);
    await http()
      .post("/api/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({})
      .expect(403);
    await http()
      .get("/api/account-requests")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(403);

    const supplierEmail = uniqueEmail("supplier");
    const supplier = await http()
      .post("/api/users")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Supplier User",
        email: supplierEmail,
        phone: "",
        role: "Supplier",
        password: "StrongPass123",
      })
      .expect(201);

    await login(supplierEmail, "StrongPass123").expect(200);
    const suspended = await http()
      .patch(`/api/users/${supplier.body.id}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "suspended" })
      .expect(200);
    expect(suspended.body.status).toBe("suspended");
    await login(supplierEmail, "StrongPass123").expect(403);

    const reactivated = await http()
      .patch(`/api/users/${supplier.body.id}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "active" })
      .expect(200);
    expect(reactivated.body.status).toBe("active");
    await login(supplierEmail, "StrongPass123").expect(200);

    await http()
      .patch("/api/users/usr_missing/status")
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "suspended" })
      .expect(404);
  });

  it("approves account requests with a one-time temporary password and forces a password change", async () => {
    const email = uniqueEmail("supplier-request");
    const invalid = await http()
      .post("/api/account-requests")
      .send({
        fullName: "M",
        email: "bad-email",
        phone: "123",
        requestedRole: "SuperAdmin",
        reason: "short",
      })
      .expect(400);
    expect(invalid.body.fieldErrors).toMatchObject({
      fullName: expect.any(Array),
      email: expect.any(Array),
      phone: expect.any(Array),
      requestedRole: expect.any(Array),
      reason: expect.any(Array),
    });

    const submitted = await http()
      .post("/api/account-requests")
      .send({
        fullName: "Mona Hassan",
        email,
        phone: "01000000000",
        requestedRole: "Supplier",
        organization: "Mona Prints",
        reason: "I supply custom blanks for the production team.",
      })
      .expect(201);
    const requestId = submitted.body.requestId as string;
    expect(requestId).toMatch(/^req_[0-9a-f]{12}$/);

    await http()
      .post("/api/account-requests")
      .send({
        fullName: "Mona Again",
        email,
        phone: "01000000000",
        requestedRole: "Supplier",
        reason: "I supply custom blanks for the production team.",
      })
      .expect(409);

    await http()
      .post("/api/account-requests")
      .send({
        fullName: "Existing Account",
        email: DEFAULT_SUPERADMIN_EMAIL,
        phone: "01000000000",
        requestedRole: "Supplier",
        reason: "I supply custom blanks for the production team.",
      })
      .expect(409);

    await http().get("/api/account-requests").expect(401);
    const token = await superAdminToken();
    const listed = await http()
      .get("/api/account-requests")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(listed.body[0]).toMatchObject({ id: requestId, status: "pending" });

    const approved = await http()
      .post(`/api/account-requests/${requestId}/approve`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(approved.body.request).toMatchObject({
      id: requestId,
      status: "approved",
      reviewedBy: SUPERADMIN_ID,
    });
    expect(approved.body.account).toMatchObject({
      email,
      role: "Supplier",
      mustChangePassword: true,
      sourceRequestId: requestId,
    });
    expect(approved.body.account).not.toHaveProperty("passwordHash");
    expect(approved.body.temporaryPassword).toMatch(/^Za-[0-9a-f]{10}-A1!$/);

    await http()
      .post(`/api/account-requests/${requestId}/approve`)
      .set("Authorization", `Bearer ${token}`)
      .expect(409);

    const temporaryPassword = approved.body.temporaryPassword as string;
    const firstLogin = await login(email, temporaryPassword).expect(200);
    expect(firstLogin.body.user.mustChangePassword).toBe(true);
    const userToken = firstLogin.body.accessToken as string;

    const wrongCurrent = await http()
      .post("/api/auth/change-password")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ currentPassword: "WrongPass123", newPassword: "NewStrongPass123" })
      .expect(400);
    expect(wrongCurrent.body.fieldErrors.currentPassword).toBeDefined();

    const samePassword = await http()
      .post("/api/auth/change-password")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        currentPassword: temporaryPassword,
        newPassword: temporaryPassword,
      });
    expect(samePassword.status).toBe(400);
    expect(samePassword.body.fieldErrors.newPassword).toBeDefined();

    await http()
      .post("/api/auth/change-password")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ currentPassword: temporaryPassword, newPassword: "NewStrongPass123" })
      .expect(200);
    await login(email, temporaryPassword).expect(401);
    const newLogin = await login(email, "NewStrongPass123").expect(200);
    expect(newLogin.body.user).toMatchObject({
      email,
      role: "Supplier",
      mustChangePassword: false,
    });

    const me = await http()
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);
    expect(me.body.mustChangePassword).toBe(false);
  });

  it("rejects requests and allows resubmission after rejection", async () => {
    const token = await superAdminToken();
    const email = uniqueEmail("rejected-request");

    const first = await http()
      .post("/api/account-requests")
      .send({
        fullName: "Rejected User",
        email,
        phone: "01000000000",
        requestedRole: "Delivery",
        reason: "I deliver orders across Cairo and Giza.",
      })
      .expect(201);
    const requestId = first.body.requestId as string;

    const rejected = await http()
      .post(`/api/account-requests/${requestId}/reject`)
      .set("Authorization", `Bearer ${token}`)
      .send({ note: "  Incomplete details  " })
      .expect(200);
    expect(rejected.body).toMatchObject({
      id: requestId,
      status: "rejected",
      reviewedBy: SUPERADMIN_ID,
      reviewNote: "Incomplete details",
    });

    await http()
      .post(`/api/account-requests/${requestId}/reject`)
      .set("Authorization", `Bearer ${token}`)
      .send({})
      .expect(409);
    await http()
      .post("/api/account-requests/req_missing/approve")
      .set("Authorization", `Bearer ${token}`)
      .expect(404);
    await http()
      .post("/api/account-requests/req_missing/reject")
      .set("Authorization", `Bearer ${token}`)
      .send({})
      .expect(404);

    const resubmitted = await http()
      .post("/api/account-requests")
      .send({
        fullName: "Rejected User",
        email,
        phone: "01000000000",
        requestedRole: "Delivery",
        reason: "I deliver orders across Cairo and Giza with full details.",
      })
      .expect(201);
    expect(resubmitted.body.requestId).not.toBe(requestId);
  });
});
