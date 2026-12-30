import { ConflictException, type HttpException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthenticatedUser } from "../../src/auth/auth.types.js";
import { permissionsForRole } from "../../src/auth/permissions.js";
import {
  AccountRequestsService,
  type AccountRequestApproval,
} from "../../src/account-requests/account-requests.service.js";
import type {
  AccountRequestRecord,
  AccountRequestRepository,
} from "../../src/account-requests/account-requests.repository.js";
import type { PublicUser } from "../../src/users/users.repository.js";
import type { UsersService } from "../../src/users/users.service.js";

const actor: AuthenticatedUser = {
  id: "usr_superadmin",
  name: "SuperAdmin",
  email: "superadminanas@zetaaxis.com",
  role: "SuperAdmin",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  permissions: permissionsForRole("SuperAdmin"),
};

function requestRecord(
  overrides: Partial<AccountRequestRecord> = {},
): AccountRequestRecord {
  return {
    id: "req_123",
    fullName: "Mona Hassan",
    email: "mona@zetaaxis.com",
    phone: "01000000000",
    requestedRole: "Supplier",
    organization: "Mona Prints",
    reason: "I supply custom blanks for the production team.",
    status: "pending",
    createdAt: "2026-01-01T10:00:00.000Z",
    ...overrides,
  };
}

function validSubmission(overrides: Record<string, unknown> = {}) {
  return {
    fullName: "Mona Hassan",
    email: "MONA@ZetaAxis.com",
    phone: "01000000000",
    requestedRole: "Supplier",
    organization: "Mona Prints",
    reason: "I supply custom blanks for the production team.",
    ...overrides,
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

let records: Map<string, AccountRequestRecord>;
let repository: {
  list: ReturnType<typeof vi.fn>;
  findById: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  update: ReturnType<typeof vi.fn>;
};
let usersService: {
  findRecordByEmail: ReturnType<typeof vi.fn>;
  createManagedUser: ReturnType<typeof vi.fn>;
};
let service: AccountRequestsService;

beforeEach(() => {
  records = new Map();
  repository = {
    list: vi.fn(async () => [...records.values()]),
    findById: vi.fn(async (id: string) => records.get(id) ?? null),
    create: vi.fn(async (request: AccountRequestRecord) => {
      records.set(request.id, request);
      return request;
    }),
    update: vi.fn(async (id: string, patch: Partial<AccountRequestRecord>) => {
      const current = records.get(id);
      if (!current) return null;
      const updated = { ...current, ...patch };
      records.set(id, updated);
      return updated;
    }),
  };
  usersService = {
    findRecordByEmail: vi.fn().mockResolvedValue(null),
    createManagedUser: vi.fn(),
  };
  service = new AccountRequestsService(
    repository as unknown as AccountRequestRepository,
    usersService as unknown as UsersService,
  );
});

describe("AccountRequestsService.submitRequest", () => {
  it("validates submission fields", async () => {
    const error = await captureError(
      service.submitRequest(
        validSubmission({
          fullName: "M",
          email: "bad",
          phone: "123",
          requestedRole: "SuperAdmin",
          reason: "short",
        }),
      ),
    );

    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({
      message: "Please check the highlighted fields and try again.",
      fieldErrors: {
        fullName: expect.any(Array),
        email: expect.any(Array),
        phone: expect.any(Array),
        requestedRole: expect.any(Array),
        reason: expect.any(Array),
      },
    });
  });

  it("creates a trimmed pending request with a generated reference", async () => {
    const result = await service.submitRequest(
      validSubmission({
        fullName: "  Mona Hassan ",
        organization: "  Mona Prints ",
        reason: "  I supply custom blanks for the production team.  ",
      }),
    );

    expect(result.requestId).toMatch(/^req_[0-9a-f]{12}$/);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: result.requestId,
        fullName: "Mona Hassan",
        email: "mona@zetaaxis.com",
        phone: "01000000000",
        requestedRole: "Supplier",
        organization: "Mona Prints",
        reason: "I supply custom blanks for the production team.",
        status: "pending",
      }),
    );
  });

  it("rejects emails that already have accounts or pending requests", async () => {
    usersService.findRecordByEmail.mockResolvedValueOnce({ id: "usr_1" });
    const existingAccount = await captureError(service.submitRequest(validSubmission()));
    expect(existingAccount.getStatus()).toBe(409);
    expect(existingAccount.getResponse()).toMatchObject({
      message: "An account with this email already exists.",
    });

    records.set(
      "req_pending",
      requestRecord({ id: "req_pending", email: "mona@zetaaxis.com" }),
    );
    const duplicatePending = await captureError(
      service.submitRequest(validSubmission()),
    );
    expect(duplicatePending.getStatus()).toBe(409);
    expect(duplicatePending.getResponse()).toMatchObject({
      message: "A request for this email is already waiting for review.",
    });

    records.set(
      "req_pending",
      requestRecord({
        id: "req_pending",
        email: "mona@zetaaxis.com",
        status: "rejected",
      }),
    );
    await expect(service.submitRequest(validSubmission())).resolves.toMatchObject({
      requestId: expect.stringMatching(/^req_/),
    });
  });

  it("lists requests newest first", async () => {
    records.set(
      "req_old",
      requestRecord({ id: "req_old", createdAt: "2026-01-01T00:00:00.000Z" }),
    );
    records.set(
      "req_new",
      requestRecord({ id: "req_new", createdAt: "2026-01-03T00:00:00.000Z" }),
    );
    records.set(
      "req_mid",
      requestRecord({ id: "req_mid", createdAt: "2026-01-02T00:00:00.000Z" }),
    );

    const list = await service.listRequests();

    expect(list.map((entry) => entry.id)).toEqual([
      "req_new",
      "req_mid",
      "req_old",
    ]);
  });
});

describe("AccountRequestsService approval and rejection", () => {
  const account: PublicUser = {
    id: "usr_created",
    name: "Mona Hassan",
    email: "mona@zetaaxis.com",
    phone: "01000000000",
    role: "Supplier",
    status: "active",
    mustChangePassword: true,
    isFixedSuperAdmin: false,
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
    organization: "Mona Prints",
    sourceRequestId: "req_123",
  };

  it("approves a request, creates the account with a temporary password and returns it once", async () => {
    records.set("req_123", requestRecord());
    usersService.createManagedUser.mockResolvedValue(account);

    const result: AccountRequestApproval = await service.approveRequest(
      "req_123",
      actor,
    );

    expect(result.temporaryPassword).toMatch(/^Za-[0-9a-f]{10}-A1!$/);
    expect(usersService.createManagedUser).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Mona Hassan",
        email: "mona@zetaaxis.com",
        phone: "01000000000",
        role: "Supplier",
        password: result.temporaryPassword,
        organization: "Mona Prints",
        sourceRequestId: "req_123",
        mustChangePassword: true,
      }),
    );
    expect(repository.update).toHaveBeenCalledWith(
      "req_123",
      expect.objectContaining({
        status: "approved",
        reviewedBy: "usr_superadmin",
        createdUserId: "usr_created",
      }),
    );
    expect(result.request.status).toBe("approved");
    expect(result.account.mustChangePassword).toBe(true);
  });

  it("rejects approving missing or already-reviewed requests", async () => {
    const missing = await captureError(service.approveRequest("req_missing", actor));
    expect(missing.getStatus()).toBe(404);

    records.set(
      "req_123",
      requestRecord({ status: "approved", reviewedAt: "2026-01-02T00:00:00.000Z" }),
    );
    const reviewed = await captureError(service.approveRequest("req_123", actor));
    expect(reviewed.getStatus()).toBe(409);
    expect(reviewed.getResponse()).toMatchObject({
      message: "This request has already been reviewed.",
    });
    expect(usersService.createManagedUser).not.toHaveBeenCalled();
  });

  it("propagates email conflicts and maps unexpected account failures to 500", async () => {
    records.set("req_123", requestRecord());
    usersService.createManagedUser.mockRejectedValueOnce(
      new ConflictException("An account with this email already exists."),
    );
    const conflict = await captureError(service.approveRequest("req_123", actor));
    expect(conflict.getStatus()).toBe(409);

    usersService.createManagedUser.mockRejectedValueOnce(new Error("disk full"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const failure = await captureError(service.approveRequest("req_123", actor));
    expect(failure.getStatus()).toBe(500);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("returns 404 when the approval update cannot find the request", async () => {
    records.set("req_123", requestRecord());
    usersService.createManagedUser.mockResolvedValue(account);
    repository.update.mockResolvedValueOnce(null);

    const error = await captureError(service.approveRequest("req_123", actor));
    expect(error.getStatus()).toBe(404);
  });

  it("rejects pending requests with an optional note", async () => {
    records.set("req_123", requestRecord());
    records.set("req_456", requestRecord({ id: "req_456" }));

    const withNote = await service.rejectRequest(
      "req_123",
      { note: "  Incomplete details  " },
      actor,
    );
    expect(withNote).toMatchObject({
      status: "rejected",
      reviewedBy: "usr_superadmin",
      reviewNote: "Incomplete details",
    });

    const withoutNote = await service.rejectRequest("req_456", {}, actor);
    expect(withoutNote.status).toBe("rejected");
    expect(withoutNote).not.toHaveProperty("reviewNote");
  });

  it("validates rejection notes and reviewed state", async () => {
    const invalid = await captureError(
      service.rejectRequest("req_123", { note: "x".repeat(501) }, actor),
    );
    expect(invalid.getStatus()).toBe(400);
    expect(invalid.getResponse()).toMatchObject({
      message: "Please check the rejection note and try again.",
      fieldErrors: { note: expect.any(Array) },
    });

    const missing = await captureError(service.rejectRequest("req_missing", {}, actor));
    expect(missing.getStatus()).toBe(404);

    records.set(
      "req_123",
      requestRecord({ status: "rejected", reviewedAt: "2026-01-02T00:00:00.000Z" }),
    );
    const reviewed = await captureError(service.rejectRequest("req_123", {}, actor));
    expect(reviewed.getStatus()).toBe(409);
  });

  it("returns 404 when the rejection update cannot find the request", async () => {
    records.set("req_123", requestRecord());
    repository.update.mockResolvedValueOnce(null);

    const error = await captureError(service.rejectRequest("req_123", {}, actor));
    expect(error.getStatus()).toBe(404);
  });
});
