import type { HttpException } from "@nestjs/common";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthService } from "../../src/auth/auth.service.js";
import type { UserRecord } from "../../src/users/users.repository.js";
import type { UsersService } from "../../src/users/users.service.js";
import { hashPassword, verifyPassword } from "../../src/auth/password.js";

let passwordHash: string;

beforeAll(async () => {
  passwordHash = await hashPassword("StrongPass123");
});

function userRecord(overrides: Partial<UserRecord> = {}): UserRecord {
  return {
    id: "usr_1",
    name: "Mona Hassan",
    email: "mona@zetaaxis.com",
    role: "Admin",
    status: "active",
    passwordHash,
    mustChangePassword: false,
    isFixedSuperAdmin: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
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

let signAsync: ReturnType<typeof vi.fn>;
let usersService: {
  findRecordByEmail: ReturnType<typeof vi.fn>;
  findRecordById: ReturnType<typeof vi.fn>;
  updatePassword: ReturnType<typeof vi.fn>;
};
let service: AuthService;

beforeEach(() => {
  signAsync = vi.fn().mockResolvedValue("signed-jwt");
  usersService = {
    findRecordByEmail: vi.fn(),
    findRecordById: vi.fn(),
    updatePassword: vi.fn().mockResolvedValue(userRecord()),
  };
  service = new AuthService(
    { signAsync } as never,
    usersService as unknown as UsersService,
  );
});

describe("AuthService.login", () => {
  it("validates the login payload", async () => {
    const error = await captureError(
      service.login({ email: "not-an-email", password: "" }),
    );

    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({
      message: "Please check the highlighted fields and try again.",
      fieldErrors: { email: expect.any(Array), password: expect.any(Array) },
    });
    expect(usersService.findRecordByEmail).not.toHaveBeenCalled();
  });

  it("rejects unknown emails and wrong passwords with the same error", async () => {
    usersService.findRecordByEmail.mockResolvedValueOnce(null);
    const missing = await captureError(
      service.login({ email: "missing@zetaaxis.com", password: "StrongPass123" }),
    );
    expect(missing.getStatus()).toBe(401);
    expect(missing.getResponse()).toMatchObject({ message: "Invalid email or password." });

    usersService.findRecordByEmail.mockResolvedValueOnce(userRecord());
    const wrong = await captureError(
      service.login({ email: "mona@zetaaxis.com", password: "WrongPass123" }),
    );
    expect(wrong.getStatus()).toBe(401);
    expect(wrong.getResponse()).toMatchObject({ message: "Invalid email or password." });
  });

  it("rejects suspended accounts", async () => {
    usersService.findRecordByEmail.mockResolvedValue(
      userRecord({ status: "suspended" }),
    );

    const error = await captureError(
      service.login({ email: "mona@zetaaxis.com", password: "StrongPass123" }),
    );

    expect(error.getStatus()).toBe(403);
    expect(error.getResponse()).toMatchObject({
      message: "This account has been suspended. Please contact a SuperAdmin.",
    });
    expect(signAsync).not.toHaveBeenCalled();
  });

  it("signs a JWT and returns the authenticated user with permissions", async () => {
    usersService.findRecordByEmail.mockResolvedValue(userRecord());

    const result = await service.login({
      email: "  MONA@ZetaAxis.com ",
      password: "StrongPass123",
    });

    expect(usersService.findRecordByEmail).toHaveBeenCalledWith("mona@zetaaxis.com");
    expect(signAsync).toHaveBeenCalledWith({
      sub: "usr_1",
      email: "mona@zetaaxis.com",
      role: "Admin",
    });
    expect(result.accessToken).toBe("signed-jwt");
    expect(result.user).toMatchObject({
      id: "usr_1",
      email: "mona@zetaaxis.com",
      role: "Admin",
      mustChangePassword: false,
    });
    expect(result.user.permissions).toContain("orders:update");
    expect(result.user.permissions).not.toContain("users:manage");
    expect(result.user).not.toHaveProperty("passwordHash");
  });
});

describe("AuthService.changePassword", () => {
  it("validates password input", async () => {
    const error = await captureError(service.changePassword("usr_1", {}));

    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({
      message: "Please check the highlighted fields and try again.",
      fieldErrors: {
        currentPassword: expect.any(Array),
        newPassword: expect.any(Array),
      },
    });
  });

  it("rejects missing users with an unauthorized error", async () => {
    usersService.findRecordById.mockResolvedValue(null);

    const error = await captureError(
      service.changePassword("usr_missing", {
        currentPassword: "StrongPass123",
        newPassword: "NewStrongPass123",
      }),
    );

    expect(error.getStatus()).toBe(401);
  });

  it("rejects an incorrect current password", async () => {
    usersService.findRecordById.mockResolvedValue(userRecord());

    const error = await captureError(
      service.changePassword("usr_1", {
        currentPassword: "WrongPass123",
        newPassword: "NewStrongPass123",
      }),
    );

    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({
      message: "Your current password is incorrect.",
      fieldErrors: { currentPassword: ["Your current password is incorrect."] },
    });
    expect(usersService.updatePassword).not.toHaveBeenCalled();
  });

  it("rejects reusing the current password", async () => {
    usersService.findRecordById.mockResolvedValue(userRecord());

    const error = await captureError(
      service.changePassword("usr_1", {
        currentPassword: "StrongPass123",
        newPassword: "StrongPass123",
      }),
    );

    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({
      message: "Choose a new password that is different from your current password.",
      fieldErrors: { newPassword: ["Choose a different password."] },
    });
    expect(usersService.updatePassword).not.toHaveBeenCalled();
  });

  it("hashes and stores the new password while clearing the forced-change flag", async () => {
    usersService.findRecordById.mockResolvedValue(userRecord({ mustChangePassword: true }));

    await expect(
      service.changePassword("usr_1", {
        currentPassword: "StrongPass123",
        newPassword: "NewStrongPass123",
      }),
    ).resolves.toEqual({ status: "ok" });

    expect(usersService.updatePassword).toHaveBeenCalledTimes(1);
    const [id, newHash, mustChange] = usersService.updatePassword.mock.calls[0] as [
      string,
      string,
      boolean,
    ];
    expect(id).toBe("usr_1");
    expect(mustChange).toBe(false);
    expect(newHash).not.toBe("NewStrongPass123");
    await expect(verifyPassword("NewStrongPass123", newHash)).resolves.toBe(true);
  });
});
