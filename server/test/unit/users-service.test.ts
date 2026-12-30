import type { HttpException } from "@nestjs/common";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_SUPERADMIN_EMAIL,
  DEFAULT_SUPERADMIN_PASSWORD,
  SUPERADMIN_ID,
} from "../../src/auth/auth.constants.js";
import { verifyPassword } from "../../src/auth/password.js";
import {
  createFileUserRepository,
  type UsersRepository,
} from "../../src/users/users.repository.js";
import { UsersService } from "../../src/users/users.service.js";

async function captureError(promise: Promise<unknown>): Promise<HttpException> {
  try {
    await promise;
  } catch (error) {
    return error as HttpException;
  }
  throw new Error("Expected the service call to reject");
}

let directory: string;
let repository: UsersRepository;
let service: UsersService;
let originalEmail: string | undefined;
let originalPassword: string | undefined;

beforeEach(async () => {
  originalEmail = process.env.SUPERADMIN_EMAIL;
  originalPassword = process.env.SUPERADMIN_PASSWORD;
  delete process.env.SUPERADMIN_EMAIL;
  delete process.env.SUPERADMIN_PASSWORD;
  directory = await mkdtemp(path.join(tmpdir(), "zetaaxis-users-"));
  repository = createFileUserRepository(path.join(directory, "users.json"));
  service = new UsersService(repository);
});

afterEach(async () => {
  if (originalEmail === undefined) delete process.env.SUPERADMIN_EMAIL;
  else process.env.SUPERADMIN_EMAIL = originalEmail;
  if (originalPassword === undefined) delete process.env.SUPERADMIN_PASSWORD;
  else process.env.SUPERADMIN_PASSWORD = originalPassword;
  vi.restoreAllMocks();
  await rm(directory, { recursive: true, force: true });
});

describe("UsersService", () => {
  it("seeds a single protected SuperAdmin with the default credentials", async () => {
    await service.onModuleInit();
    await service.ensureSuperAdmin();

    const users = await service.listUsers();
    expect(users).toHaveLength(1);
    expect(users[0]).toMatchObject({
      id: SUPERADMIN_ID,
      email: DEFAULT_SUPERADMIN_EMAIL,
      role: "SuperAdmin",
      status: "active",
      mustChangePassword: false,
      isFixedSuperAdmin: true,
    });
    const record = await service.findRecordById(SUPERADMIN_ID);
    expect(record).not.toBeNull();
    await expect(
      verifyPassword(DEFAULT_SUPERADMIN_PASSWORD, record?.passwordHash ?? ""),
    ).resolves.toBe(true);
  });

  it("supports configured SuperAdmin credentials and removes stray SuperAdmins", async () => {
    process.env.SUPERADMIN_EMAIL = "  Boss@ZetaAxis.com ";
    process.env.SUPERADMIN_PASSWORD = "ConfiguredPass1!";
    await repository.ensureSuperAdmin({
      id: "usr_other_super",
      name: "Other",
      email: "other@zetaaxis.com",
      passwordHash: "irrelevant",
    });
    await repository.create({
      id: "usr_other_super_2",
      name: "Other 2",
      email: "other2@zetaaxis.com",
      role: "SuperAdmin",
      status: "active",
      passwordHash: "irrelevant",
      mustChangePassword: false,
      isFixedSuperAdmin: true,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    });

    const seeded = await service.ensureSuperAdmin();

    expect(seeded).toMatchObject({
      id: SUPERADMIN_ID,
      email: "boss@zetaaxis.com",
      role: "SuperAdmin",
    });
    await expect(
      verifyPassword("ConfiguredPass1!", seeded.passwordHash),
    ).resolves.toBe(true);
    const users = await repository.list();
    expect(users.map((user) => user.id)).toEqual([SUPERADMIN_ID]);
  });

  it("creates managed accounts and hashes their password", async () => {
    await service.onModuleInit();

    const user = await service.createManagedUser({
      name: "  Mona Hassan  ",
      email: " MONA@ZetaAxis.com ",
      phone: "01000000000",
      role: "Supplier",
      password: "StrongPass123",
      organization: "Mona Prints",
      mustChangePassword: true,
      sourceRequestId: "req_123",
    });

    expect(user).toMatchObject({
      name: "Mona Hassan",
      email: "mona@zetaaxis.com",
      phone: "01000000000",
      role: "Supplier",
      status: "active",
      organization: "Mona Prints",
      sourceRequestId: "req_123",
      mustChangePassword: true,
      isFixedSuperAdmin: false,
    });
    expect(user).not.toHaveProperty("passwordHash");
    const record = await service.findRecordById(user.id);
    await expect(
      verifyPassword("StrongPass123", record?.passwordHash ?? ""),
    ).resolves.toBe(true);
  });

  it("validates manually created users and rejects duplicate emails", async () => {
    await service.onModuleInit();

    const invalid = await captureError(
      service.createUser({
        name: "A",
        email: "not-an-email",
        phone: "123",
        role: "SuperAdmin",
        password: "short",
      }),
    );
    expect(invalid.getStatus()).toBe(400);
    expect(invalid.getResponse()).toMatchObject({
      message: "Please check the highlighted fields and try again.",
      fieldErrors: {
        name: expect.any(Array),
        email: expect.any(Array),
        phone: expect.any(Array),
        role: expect.any(Array),
        password: expect.any(Array),
      },
    });

    const created = await service.createUser({
      name: "Mona Hassan",
      email: "mona@zetaaxis.com",
      phone: "",
      role: "Admin",
      password: "StrongPass123",
    });
    expect(created.role).toBe("Admin");

    const duplicate = await captureError(
      service.createUser({
        name: "Other Mona",
        email: "MONA@zetaaxis.com",
        phone: "",
        role: "Admin",
        password: "StrongPass123",
      }),
    );
    expect(duplicate.getStatus()).toBe(409);
    expect(duplicate.getResponse()).toMatchObject({
      message: "An account with this email already exists.",
    });
  });

  it("propagates unexpected repository failures", async () => {
    vi.spyOn(repository, "findByEmail").mockResolvedValueOnce(null);
    vi.spyOn(repository, "create").mockRejectedValueOnce(new Error("unexpected"));

    await expect(
      service.createManagedUser({
        name: "Mona Hassan",
        email: "mona@zetaaxis.com",
        role: "User",
        password: "StrongPass123",
      }),
    ).rejects.toThrow("unexpected");
  });

  it("maps a concurrent repository email conflict to 409", async () => {
    const { UserEmailTakenError } = await import(
      "../../src/users/users.repository.js"
    );
    vi.spyOn(repository, "findByEmail").mockResolvedValueOnce(null);
    vi.spyOn(repository, "create").mockRejectedValueOnce(
      new UserEmailTakenError("mona@zetaaxis.com"),
    );

    const error = await captureError(
      service.createUser({
        name: "Mona Hassan",
        email: "mona@zetaaxis.com",
        phone: "",
        role: "User",
        password: "StrongPass123",
      }),
    );
    expect(error.getStatus()).toBe(409);
  });

  it("validates and updates account status while protecting SuperAdmin", async () => {
    await service.onModuleInit();
    const created = await service.createUser({
      name: "Mona Hassan",
      email: "mona@zetaaxis.com",
      phone: "",
      role: "Supplier",
      password: "StrongPass123",
    });

    const invalid = await captureError(
      service.updateUserStatus(created.id, { status: "deleted" }),
    );
    expect(invalid.getStatus()).toBe(400);
    expect(invalid.getResponse()).toMatchObject({
      message: "Choose a valid account status.",
      fieldErrors: { status: expect.any(Array) },
    });

    const missing = await captureError(
      service.updateUserStatus("usr_missing", { status: "suspended" }),
    );
    expect(missing.getStatus()).toBe(404);

    const protectedAccount = await captureError(
      service.updateUserStatus(SUPERADMIN_ID, { status: "suspended" }),
    );
    expect(protectedAccount.getStatus()).toBe(403);

    const suspended = await service.updateUserStatus(created.id, {
      status: "suspended",
    });
    expect(suspended.status).toBe("suspended");

    const active = await service.updateUserStatus(created.id, {
      status: "active",
    });
    expect(active.status).toBe("active");
  });

  it("returns 404 when the repository update disappears mid-flight", async () => {
    await service.onModuleInit();
    const created = await service.createUser({
      name: "Mona Hassan",
      email: "mona@zetaaxis.com",
      phone: "",
      role: "Supplier",
      password: "StrongPass123",
    });
    const findById = repository.findById.bind(repository);
    vi.spyOn(repository, "findById").mockImplementation(async (id) => {
      if (id === created.id) {
        return {
          id: created.id,
          name: created.name,
          email: created.email,
          role: created.role,
          status: "active",
          passwordHash: "hash",
          mustChangePassword: false,
          isFixedSuperAdmin: false,
          createdAt: created.createdAt,
          updatedAt: created.updatedAt,
        };
      }
      return findById(id);
    });
    vi.spyOn(repository, "update").mockResolvedValueOnce(null);

    const error = await captureError(
      service.updateUserStatus(created.id, { status: "suspended" }),
    );
    expect(error.getStatus()).toBe(404);
  });

  it("updates passwords and flags missing users", async () => {
    await service.onModuleInit();

    const missing = await captureError(
      service.updatePassword("usr_missing", "new-hash", false),
    );
    expect(missing.getStatus()).toBe(404);

    const updated = await service.updatePassword(
      SUPERADMIN_ID,
      "new-hash",
      false,
    );
    expect(updated.passwordHash).toBe("new-hash");
    expect(updated.mustChangePassword).toBe(false);
  });
});
