import { beforeEach, describe, expect, it, vi } from "vitest";

const { redirectMock } = vi.hoisted(() => ({
  redirectMock: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...actual, changePassword: vi.fn() };
});
vi.mock("@/lib/auth/session", () => ({
  clearSession: vi.fn(),
  getAuthenticatedSession: vi.fn(),
}));

import { changePasswordAction, logoutAction } from "@/app/dashboard/actions";
import { revalidatePath } from "next/cache";
import { ApiError, changePassword } from "@/lib/api/client";
import { clearSession, getAuthenticatedSession } from "@/lib/auth/session";
import type { AuthenticatedUser } from "@/lib/api/types";

const user: AuthenticatedUser = {
  id: "usr_1",
  name: "Mona Hassan",
  email: "mona@zetaaxis.com",
  role: "User",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  permissions: ["dashboard:view", "profile:manage"],
};

function formData(newPassword = "NewStrongPass1", confirmPassword = newPassword): FormData {
  const data = new FormData();
  data.set("currentPassword", "OldPass1");
  data.set("newPassword", newPassword);
  data.set("confirmPassword", confirmPassword);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("dashboard auth actions", () => {
  it("logs out and redirects to sign in", async () => {
    await expect(logoutAction()).rejects.toThrow("NEXT_REDIRECT");
    expect(clearSession).toHaveBeenCalled();
    expect(redirectMock).toHaveBeenCalledWith("/login");
  });

  it("rejects password changes without a session", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue(null);
    await expect(changePasswordAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "Your session has expired. Please sign in again.",
    });
  });

  it("rejects mismatched new passwords before calling the API", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user });
    await expect(
      changePasswordAction(undefined, formData("NewStrongPass1", "DifferentPass1")),
    ).resolves.toEqual({
      status: "error",
      message: "The new passwords do not match.",
      fieldErrors: { confirmPassword: ["The new passwords do not match."] },
    });
    expect(changePassword).not.toHaveBeenCalled();
  });

  it("changes the password, revalidates pages and reports success", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user });
    vi.mocked(changePassword).mockResolvedValue({ status: "ok" });

    await expect(changePasswordAction(undefined, formData())).resolves.toEqual({
      status: "success",
      message: "Password updated. Your account is now secured.",
    });
    expect(changePassword).toHaveBeenCalledWith(
      { currentPassword: "OldPass1", newPassword: "NewStrongPass1" },
      "jwt",
    );
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/profile");
  });

  it("maps API errors and unexpected failures", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user });
    vi.mocked(changePassword).mockRejectedValueOnce(
      new ApiError("Current password incorrect", 400, {
        currentPassword: ["Wrong password"],
      }),
    );
    await expect(changePasswordAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "Current password incorrect",
      fieldErrors: { currentPassword: ["Wrong password"] },
    });

    vi.mocked(changePassword).mockRejectedValueOnce(new ApiError("Server error", 500));
    await expect(changePasswordAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "Server error",
    });

    vi.mocked(changePassword).mockRejectedValueOnce(new Error("network"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(changePasswordAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "We could not update your password right now. Please try again.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
