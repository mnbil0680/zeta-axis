import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...actual, updateServiceRequestStatus: vi.fn() };
});
vi.mock("@/lib/auth/session", () => ({
  getAuthenticatedSession: vi.fn(),
}));

import { updateServiceRequestStatusAction } from "@/app/dashboard/service-requests/actions";
import { revalidatePath } from "next/cache";
import { ApiError, updateServiceRequestStatus } from "@/lib/api/client";
import { getAuthenticatedSession } from "@/lib/auth/session";
import type { AuthenticatedUser, ServiceRequestRecord } from "@/lib/api/types";

const moderator: AuthenticatedUser = {
  id: "usr_mod",
  name: "Moderator",
  email: "mod@zetaaxis.com",
  role: "Moderator",
  status: "active",
  mustChangePassword: false,
  isFixedSuperAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  permissions: ["service_requests:read", "service_requests:update"],
};

const request: ServiceRequestRecord = {
  requestId: "REQ-1",
  submissionId: "sub-1",
  createdAt: "2026-01-01T00:00:00.000Z",
  serviceId: "printing",
  requestType: "service",
  name: "Customer",
  phone: "01000000000",
  description: "Print 20 shirts",
  status: "in_review",
};

function formData(requestId: string, status: string): FormData {
  const data = new FormData();
  data.set("requestId", requestId);
  data.set("status", status);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateServiceRequestStatusAction", () => {
  it("requires a session and update permission", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue(null);
    await expect(updateServiceRequestStatusAction(undefined, formData("REQ-1", "in_review"))).resolves.toEqual({
      status: "error",
      message: "Your session has expired. Please sign in again.",
    });

    vi.mocked(getAuthenticatedSession).mockResolvedValue({
      token: "jwt",
      user: { ...moderator, role: "User", permissions: ["service_requests:read"] },
    });
    await expect(updateServiceRequestStatusAction(undefined, formData("REQ-1", "in_review"))).resolves.toEqual({
      status: "error",
      message: "Your role cannot update service request statuses.",
    });
  });

  it("validates reference and status fields", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: moderator });
    await expect(updateServiceRequestStatusAction(undefined, formData("", "in_review"))).resolves.toEqual({
      status: "error",
      message: "Choose a status before updating the request.",
    });
    await expect(updateServiceRequestStatusAction(undefined, formData("REQ-1", ""))).resolves.toEqual({
      status: "error",
      message: "Choose a status before updating the request.",
    });
  });

  it("updates the request status and revalidates pages", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: moderator });
    vi.mocked(updateServiceRequestStatus).mockResolvedValue(request);

    await expect(
      updateServiceRequestStatusAction(undefined, formData("REQ-1", "in_review")),
    ).resolves.toEqual({
      status: "success",
      message: "Request REQ-1 updated to in review.",
    });
    expect(updateServiceRequestStatus).toHaveBeenCalledWith("REQ-1", "in_review", "jwt");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/service-requests");
  });

  it("maps API and unexpected failures", async () => {
    vi.mocked(getAuthenticatedSession).mockResolvedValue({ token: "jwt", user: moderator });
    vi.mocked(updateServiceRequestStatus).mockRejectedValueOnce(new ApiError("Not found", 404));
    await expect(updateServiceRequestStatusAction(undefined, formData("REQ-1", "in_review"))).resolves.toEqual({
      status: "error",
      message: "Not found",
    });

    vi.mocked(updateServiceRequestStatus).mockRejectedValueOnce(new Error("network"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(updateServiceRequestStatusAction(undefined, formData("REQ-1", "in_review"))).resolves.toEqual({
      status: "error",
      message: "We could not update this service request right now. Please try again.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
