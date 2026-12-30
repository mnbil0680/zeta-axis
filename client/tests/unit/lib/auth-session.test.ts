import { beforeEach, describe, expect, it, vi } from "vitest";

const { cookieStore, redirectMock } = vi.hoisted(() => ({
  cookieStore: {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  },
  redirectMock: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return {
    ...actual,
    getMe: vi.fn(),
  };
});

import { ApiError, getMe } from "@/lib/api/client";
import {
  SESSION_COOKIE,
  clearSession,
  createSession,
  getAuthenticatedSession,
  getSessionToken,
  requireAnyPermission,
  requirePermission,
  requireSession,
} from "@/lib/auth/session";
import type { AuthenticatedUser } from "@/lib/api/types";

const user: AuthenticatedUser = {
  id: "usr_1",
  name: "Mona Hassan",
  email: "mona@zetaaxis.com",
  role: "Admin",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  permissions: ["dashboard:view", "profile:manage", "orders:read"],
};

beforeEach(() => {
  vi.clearAllMocks();
  redirectMock.mockImplementation(() => {
    throw new Error("NEXT_REDIRECT");
  });
});

describe("auth session helpers", () => {
  it("reads, writes and clears the HttpOnly session cookie", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt-token" });
    await expect(getSessionToken()).resolves.toBe("jwt-token");
    expect(cookieStore.get).toHaveBeenCalledWith(SESSION_COOKIE);

    cookieStore.get.mockReturnValue(undefined);
    await expect(getSessionToken()).resolves.toBeNull();

    await createSession("new-token");
    expect(cookieStore.set).toHaveBeenCalledWith(
      SESSION_COOKIE,
      "new-token",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 8 * 60 * 60,
      }),
    );

    await clearSession();
    expect(cookieStore.delete).toHaveBeenCalledWith(SESSION_COOKIE);
  });

  it("returns null when no token exists and loads the user when present", async () => {
    cookieStore.get.mockReturnValue(undefined);
    await expect(getAuthenticatedSession()).resolves.toBeNull();
    expect(getMe).not.toHaveBeenCalled();

    cookieStore.get.mockReturnValue({ value: "jwt-token" });
    vi.mocked(getMe).mockResolvedValue(user);
    await expect(getAuthenticatedSession()).resolves.toEqual({
      token: "jwt-token",
      user,
    });
    expect(getMe).toHaveBeenCalledWith("jwt-token");
  });

  it("treats 401 and 403 API errors as an empty session and rethrows others", async () => {
    cookieStore.get.mockReturnValue({ value: "expired" });
    vi.mocked(getMe).mockRejectedValueOnce(new ApiError("expired", 401));
    await expect(getAuthenticatedSession()).resolves.toBeNull();

    vi.mocked(getMe).mockRejectedValueOnce(new ApiError("suspended", 403));
    await expect(getAuthenticatedSession()).resolves.toBeNull();

    vi.mocked(getMe).mockRejectedValueOnce(new ApiError("server error", 500));
    await expect(getAuthenticatedSession()).rejects.toMatchObject({ status: 500 });
  });

  it("requires a session and redirects with a safe next path", async () => {
    cookieStore.get.mockReturnValue(undefined);
    await expect(requireSession("/dashboard/users")).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/login?next=%2Fdashboard%2Fusers");

    cookieStore.get.mockReturnValue({ value: "jwt-token" });
    vi.mocked(getMe).mockResolvedValue(user);
    await expect(requireSession("/dashboard/orders")).resolves.toEqual({
      token: "jwt-token",
      user,
    });
  });

  it("redirects when a required permission is missing", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt-token" });
    vi.mocked(getMe).mockResolvedValue(user);

    await expect(requirePermission("users:manage", "/dashboard/users")).rejects.toThrow(
      "NEXT_REDIRECT",
    );
    expect(redirectMock).toHaveBeenCalledWith("/dashboard?forbidden=1");

    await expect(requirePermission("orders:read")).resolves.toEqual({
      token: "jwt-token",
      user,
    });
  });

  it("supports any-of permission checks", async () => {
    cookieStore.get.mockReturnValue({ value: "jwt-token" });
    vi.mocked(getMe).mockResolvedValue(user);

    await expect(
      requireAnyPermission(["users:manage", "orders:read"]),
    ).resolves.toEqual({ token: "jwt-token", user });

    await expect(requireAnyPermission(["users:manage"])).rejects.toThrow(
      "NEXT_REDIRECT",
    );
    expect(redirectMock).toHaveBeenCalledWith("/dashboard?forbidden=1");
  });
});
