import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return { ...actual, submitAccountRequest: vi.fn() };
});

import { submitAccountRequestAction } from "@/app/request-account/actions";
import { ApiError, submitAccountRequest } from "@/lib/api/client";

function formData(overrides: Record<string, string> = {}): FormData {
  const values = {
    fullName: "Mona Hassan",
    email: "mona@zetaaxis.com",
    phone: "01000000000",
    requestedRole: "Supplier",
    organization: "Mona Prints",
    reason: "I supply custom blanks for the production team.",
    ...overrides,
  };
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("submitAccountRequestAction", () => {
  it("submits trimmed values and returns the request reference", async () => {
    vi.mocked(submitAccountRequest).mockResolvedValue({ requestId: "req_123" });

    await expect(
      submitAccountRequestAction(undefined, formData({ fullName: "  Mona Hassan  " })),
    ).resolves.toEqual({ status: "success", requestId: "req_123" });
    expect(submitAccountRequest).toHaveBeenCalledWith({
      fullName: "Mona Hassan",
      email: "mona@zetaaxis.com",
      phone: "01000000000",
      requestedRole: "Supplier",
      organization: "Mona Prints",
      reason: "I supply custom blanks for the production team.",
    });
  });

  it("returns API errors with optional field errors", async () => {
    vi.mocked(submitAccountRequest).mockRejectedValueOnce(
      new ApiError("Please check fields", 400, { reason: ["Too short"] }),
    );
    await expect(submitAccountRequestAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "Please check fields",
      fieldErrors: { reason: ["Too short"] },
    });

    vi.mocked(submitAccountRequest).mockRejectedValueOnce(
      new ApiError("An account with this email already exists.", 409),
    );
    await expect(submitAccountRequestAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "An account with this email already exists.",
    });
  });

  it("returns a generic error when the API is unreachable", async () => {
    vi.mocked(submitAccountRequest).mockRejectedValue(new Error("down"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(submitAccountRequestAction(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "We could not send your request right now. Please try again in a moment.",
    });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
