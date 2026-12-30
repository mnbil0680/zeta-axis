import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/client")>();
  return {
    ...actual,
    createServiceRequest: vi.fn(),
  };
});

import { submitServiceRequest } from "@/app/services/actions";
import { ApiError, createServiceRequest } from "@/lib/api/client";

const submissionId = "123e4567-e89b-42d3-a456-426614174000";

function formData(overrides: Record<string, string> = {}): FormData {
  const values = {
    submissionId,
    serviceId: "printing",
    requestType: "service",
    name: "Test Customer",
    phone: "01000000000",
    email: "customer@example.com",
    quantity: "25",
    description: "Twenty five shirts with a two colour front print.",
    honeypot: "",
    openedAt: String(Date.now() - 5000),
    ...overrides,
  };
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("submitServiceRequest", () => {
  it("submits the form payload and returns the request reference", async () => {
    vi.mocked(createServiceRequest).mockResolvedValue({ requestId: "REQ-TEST01" });

    await expect(submitServiceRequest(undefined, formData())).resolves.toEqual({
      status: "success",
      requestId: "REQ-TEST01",
    });
    expect(createServiceRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        submissionId,
        serviceId: "printing",
        name: "Test Customer",
      }),
    );
  });

  it("returns validation errors from the API", async () => {
    vi.mocked(createServiceRequest).mockRejectedValue(
      new ApiError("Please check the highlighted fields and try again.", 400, {
        name: ["Please enter your name"],
      }),
    );

    await expect(submitServiceRequest(undefined, formData({ name: "A" }))).resolves.toEqual({
      status: "error",
      message: "Please check the highlighted fields and try again.",
      fieldErrors: { name: ["Please enter your name"] },
    });
  });

  it("returns API messages without field errors", async () => {
    vi.mocked(createServiceRequest).mockRejectedValue(
      new ApiError("That service is no longer available.", 400),
    );

    await expect(submitServiceRequest(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "That service is no longer available.",
    });
  });

  it("returns a generic error when the API is unreachable", async () => {
    vi.mocked(createServiceRequest).mockRejectedValue(new Error("network down"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(submitServiceRequest(undefined, formData())).resolves.toEqual({
      status: "error",
      message: "We could not submit your request right now. Please try again in a moment.",
    });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
