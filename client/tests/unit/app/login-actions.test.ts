import { beforeEach, describe, expect, it, vi } from "vitest";

const { redirectMock } = vi.hoisted(() => ({
  redirectMock: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...actual, login: vi.fn() };
});

vi.mock("@/lib/auth/session", () => ({
  createSession: vi.fn(),
}));

import { loginAction } from "@/app/login/actions";
import { ApiError, login } from "@/lib/api/client";
import { safeNextPath } from "@/lib/auth/redirect";
import { createSession } from "@/lib/auth/session";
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
  permissions: ["dashboard:view"],
};

function formData(overrides: Record<string, string> = {}): FormData {
  const data = new FormData();
  const values = {
    email: "mona@zetaaxis.com",
    password: "StrongPass1",
    next: "/dashboard/orders",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  redirectMock.mockImplementation(() => {
    throw new Error("NEXT_REDIRECT");
  });
});

describe("loginAction", () => {
  it("sanitises post-login redirect paths", () => {
    expect(safeNextPath(undefined)).toBe("/dashboard");
    expect(safeNextPath("")).toBe("/dashboard");
    expect(safeNextPath("https://evil.example")).toBe("/dashboard");
    expect(safeNextPath("//evil.example")).toBe("/dashboard");
    expect(safeNextPath("/login?x=1")).toBe("/dashboard");
    expect(safeNextPath("/request-account")).toBe("/dashboard");
    expect(safeNextPath("/api/users")).toBe("/dashboard");
    expect(safeNextPath("/dashboard/orders")).toBe("/dashboard/orders");
  });

  it("signs in, stores the session cookie, and redirects to the requested page", async () => {
    vi.mocked(login).mockResolvedValue({ accessToken: "jwt-token", user });

    await expect(loginAction(undefined, formData())).rejects.toThrow("NEXT_REDIRECT");

    expect(login).toHaveBeenCalledWith({
      email: "mona@zetaaxis.com",
      password: "StrongPass1",
    });
    expect(createSession).toHaveBeenCalledWith("jwt-token");
    expect(redirectMock).toHaveBeenCalledWith("/dashboard/orders");
  });

  it("falls back to the dashboard when next is unsafe", async () => {
    vi.mocked(login).mockResolvedValue({ accessToken: "jwt-token", user });

    await expect(
      loginAction(undefined, formData({ next: "//evil.example" })),
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
  });

  it("forces temporary-password users to the profile security page", async () => {
    vi.mocked(login).mockResolvedValue({
      accessToken: "jwt-token",
      user: { ...user, mustChangePassword: true },
    });

    await expect(loginAction(undefined, formData())).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/dashboard/profile?change=required");
  });

  it("returns API field errors and plain API errors", async () => {
    vi.mocked(login).mockRejectedValueOnce(
      new ApiError("Please check fields", 400, { email: ["Invalid email"] }),
    );
    await expect(loginAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "Please check fields",
      fieldErrors: { email: ["Invalid email"] },
    });

    vi.mocked(login).mockRejectedValueOnce(new ApiError("Invalid email or password.", 401));
    await expect(loginAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "Invalid email or password.",
    });
  });

  it("returns a generic error when the API is unreachable", async () => {
    vi.mocked(login).mockRejectedValue(new Error("network"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(loginAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "We could not sign you in right now. Please try again in a moment.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
