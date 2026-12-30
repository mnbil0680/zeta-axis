import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...actual, createUser: vi.fn(), updateUserStatus: vi.fn() };
});
vi.mock("@/lib/auth/session", () => ({
  getAuthenticatedSession: vi.fn(),
}));

import {
  createUserAction,
  updateUserStatusAction,
} from "@/app/dashboard/users/actions";
import { revalidatePath } from "next/cache";
import { ApiError, createUser, updateUserStatus } from "@/lib/api/client";
import { getAuthenticatedSession } from "@/lib/auth/session";
import type { AuthenticatedUser, PublicUser } from "@/lib/api/types";

const superAdmin: AuthenticatedUser = {
  id: "usr_superadmin",
  name: "SuperAdmin",
  email: "superadminanas@zetaaxis.com",
  role: "SuperAdmin",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  permissions: ["users:manage"],
};

const user: PublicUser = {
  id: "usr_2",
  name: "Mona Hassan",
  email: "mona@zetaaxis.com",
  role: "Admin",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function formData(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("user management actions", () => {
  it("requires a session with users:manage permission", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue(null);
    await expect(createUserAction(undefined, formData({}))).resolves.toEqual({
      status: "error",
      message: "Your session has expired. Please sign in again.",
    });

    vi.mocked(getAuthenticatedSession).mockResolvedValue({
      token: "jwt",
      user: { ...superAdmin, role: "Admin", permissions: ["dashboard:view"] },
    });
    await expect(updateUserStatusAction(undefined, formData({}))).resolves.toEqual({
      status: "error",
      message: "You do not have permission to manage user accounts.",
    });
  });

  it("creates a user account with trimmed fields", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    vi.mocked(createUser).mockResolvedValue(user);

    await expect(
      createUserAction(
        undefined,
        formData({
          name: "  Mona Hassan ",
          email: " mona@zetaaxis.com ",
          phone: "01000000000",
          role: "Admin",
          password: "StrongPass1",
        }),
      ),
    ).resolves.toEqual({
      status: "success",
      message: "Account created for Mona Hassan (mona@zetaaxis.com) as Admin.",
      user,
    });
    expect(createUser).toHaveBeenCalledWith(
      {
        name: "Mona Hassan",
        email: "mona@zetaaxis.com",
        phone: "01000000000",
        role: "Admin",
        password: "StrongPass1",
      },
      "jwt",
    );
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/users");
  });

  it("maps user creation API and unexpected failures", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    vi.mocked(createUser).mockRejectedValueOnce(
      new ApiError("Validation failed", 400, { email: ["Invalid"] }),
    );
    await expect(createUserAction(undefined, formData({}))).resolves.toEqual({
      status: "error",
      message: "Validation failed",
      fieldErrors: { email: ["Invalid"] },
    });

    vi.mocked(createUser).mockRejectedValueOnce(new ApiError("Conflict", 409));
    await expect(createUserAction(undefined, formData({}))).resolves.toEqual({
      status: "error",
      message: "Conflict",
    });

    vi.mocked(createUser).mockRejectedValueOnce(new Error("network"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(createUserAction(undefined, formData({}))).resolves.toEqual({
      status: "error",
      message: "We could not create this account right now. Please try again.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("validates account status updates", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    await expect(
      updateUserStatusAction(undefined, formData({ userId: "", status: "active" })),
    ).resolves.toEqual({
      status: "error",
      message: "Account update request is missing or invalid.",
    });
    await expect(
      updateUserStatusAction(undefined, formData({ userId: "usr_2", status: "deleted" })),
    ).resolves.toEqual({
      status: "error",
      message: "Account update request is missing or invalid.",
    });
  });

  it("suspends and reactivates accounts", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    vi.mocked(updateUserStatus).mockResolvedValueOnce({ ...user, status: "suspended" });
    await expect(
      updateUserStatusAction(undefined, formData({ userId: "usr_2", status: "suspended" })),
    ).resolves.toEqual({
      status: "success",
      message: "Mona Hassan's account has been suspended.",
    });
    expect(updateUserStatus).toHaveBeenCalledWith("usr_2", "suspended", "jwt");

    vi.mocked(updateUserStatus).mockResolvedValueOnce({ ...user, status: "active" });
    await expect(
      updateUserStatusAction(undefined, formData({ userId: "usr_2", status: "active" })),
    ).resolves.toEqual({
      status: "success",
      message: "Mona Hassan's account has been reactivated.",
    });
  });

  it("maps account update failures", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    vi.mocked(updateUserStatus).mockRejectedValueOnce(
      new ApiError("SuperAdmin is protected", 403),
    );
    await expect(
      updateUserStatusAction(undefined, formData({ userId: "usr_superadmin", status: "suspended" })),
    ).resolves.toEqual({ status: "error", message: "SuperAdmin is protected" });

    vi.mocked(updateUserStatus).mockRejectedValueOnce(new Error("network"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(
      updateUserStatusAction(undefined, formData({ userId: "usr_2", status: "active" })),
    ).resolves.toEqual({
      status: "error",
      message: "We could not update this account right now. Please try again.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
