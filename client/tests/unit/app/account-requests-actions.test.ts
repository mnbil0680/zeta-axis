import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return {
    ...actual,
    approveAccountRequest: vi.fn(),
    rejectAccountRequest: vi.fn(),
  };
});
vi.mock("@/lib/auth/session", () => ({
  getAuthenticatedSession: vi.fn(),
}));

import {
  approveAccountRequestAction,
  rejectAccountRequestAction,
} from "@/app/dashboard/account-requests/actions";
import { revalidatePath } from "next/cache";
import {
  ApiError,
  approveAccountRequest,
  rejectAccountRequest,
} from "@/lib/api/client";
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
  permissions: ["account_requests:review", "users:manage"],
};

const limitedUser: AuthenticatedUser = { ...superAdmin, role: "Admin", permissions: ["dashboard:view"] };

const account: PublicUser = {
  id: "usr_2",
  name: "Mona Hassan",
  email: "mona@zetaaxis.com",
  role: "Supplier",
  status: "active",
  mustChangePassword: true,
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

describe("account request review actions", () => {
  it("requires session and review permission", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue(null);
    await expect(
      approveAccountRequestAction(undefined, formData({ requestId: "req_1" })),
    ).resolves.toEqual({
      status: "error",
      message: "Your session has expired. Please sign in again.",
    });

    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: limitedUser });
    await expect(
      rejectAccountRequestAction(undefined, formData({ requestId: "req_1" })),
    ).resolves.toEqual({
      status: "error",
      message: "You do not have permission to review account requests.",
    });
  });

  it("requires a request reference", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    await expect(
      approveAccountRequestAction(undefined, formData({ requestId: " " })),
    ).resolves.toEqual({
      status: "error",
      message: "Account request reference is missing.",
    });
  });

  it("approves a request and revalidates the affected dashboard pages", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    vi.mocked(approveAccountRequest).mockResolvedValue({
      request: {
        id: "req_1",
        fullName: "Mona Hassan",
        email: "mona@zetaaxis.com",
        phone: "01000000000",
        requestedRole: "Supplier",
        reason: "Supply partner",
        status: "approved",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      account,
      temporaryPassword: "Za-abc-A1!",
    });

    await expect(
      approveAccountRequestAction(undefined, formData({ requestId: "req_1" })),
    ).resolves.toEqual({
      status: "success",
      message: "Account created. Share the temporary password securely — it is shown only once.",
      account,
      temporaryPassword: "Za-abc-A1!",
    });
    expect(approveAccountRequest).toHaveBeenCalledWith("req_1", "jwt");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/users");
  });

  it("maps API and unexpected errors for approval", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    vi.mocked(approveAccountRequest).mockRejectedValueOnce(
      new ApiError("Already reviewed", 409),
    );
    await expect(
      approveAccountRequestAction(undefined, formData({ requestId: "req_1" })),
    ).resolves.toEqual({ status: "error", message: "Already reviewed" });

    vi.mocked(approveAccountRequest).mockRejectedValueOnce(new Error("network"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(
      approveAccountRequestAction(undefined, formData({ requestId: "req_1" })),
    ).resolves.toEqual({
      status: "error",
      message: "We could not approve this request right now. Please try again.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("rejects a request with an optional note", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    vi.mocked(rejectAccountRequest).mockResolvedValue({
      id: "req_1",
      fullName: "Mona Hassan",
      email: "mona@zetaaxis.com",
      phone: "01000000000",
      requestedRole: "Supplier",
      reason: "Supply partner",
      status: "rejected",
      createdAt: "2026-01-01T00:00:00.000Z",
    });

    await expect(
      rejectAccountRequestAction(
        undefined,
        formData({ requestId: "req_1", note: "  Not eligible  " }),
      ),
    ).resolves.toEqual({ status: "success", message: "Request rejected." });
    expect(rejectAccountRequest).toHaveBeenCalledWith("req_1", "Not eligible", "jwt");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/account-requests");
  });

  it("validates rejection input and maps rejection failures", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: superAdmin });
    await expect(
      rejectAccountRequestAction(undefined, formData({ requestId: "" })),
    ).resolves.toEqual({
      status: "error",
      message: "Account request reference is missing.",
    });

    vi.mocked(rejectAccountRequest).mockRejectedValueOnce(new ApiError("Not found", 404));
    await expect(
      rejectAccountRequestAction(undefined, formData({ requestId: "req_404" })),
    ).resolves.toEqual({ status: "error", message: "Not found" });

    vi.mocked(rejectAccountRequest).mockRejectedValueOnce(new Error("network"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(
      rejectAccountRequestAction(undefined, formData({ requestId: "req_1" })),
    ).resolves.toEqual({
      status: "error",
      message: "We could not reject this request right now. Please try again.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
