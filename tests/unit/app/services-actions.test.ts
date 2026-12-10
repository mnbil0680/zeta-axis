import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Service } from "@/lib/data/types";
import { requestIdFromSubmission } from "@/lib/domain/ids";

vi.mock("@/lib/data/catalog", () => ({
  getServices: vi.fn(),
}));

vi.mock("@/lib/data/requests", () => ({
  serviceRequestRepository: {
    create: vi.fn(),
  },
}));

import { submitServiceRequest } from "@/app/services/actions";
import { getServices } from "@/lib/data/catalog";
import { serviceRequestRepository } from "@/lib/data/requests";

const submissionId = "123e4567-e89b-42d3-a456-426614174000";

const service: Service = {
  id: "printing",
  slug: "printing",
  name: "Screen & DTG Printing",
  summary: "Printing",
  description: "Printing service",
  startingPrice: 150,
  leadTimeDays: 4,
  features: ["Screen printing"],
  isActive: true,
};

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
  vi.mocked(getServices).mockResolvedValue([service]);
  vi.mocked(serviceRequestRepository.create).mockResolvedValue(undefined);
});

describe("submitServiceRequest", () => {
  it("creates a request and returns its reference", async () => {
    const result = await submitServiceRequest(undefined, formData());

    expect(result).toEqual({
      status: "success",
      requestId: requestIdFromSubmission(submissionId),
    });
    expect(serviceRequestRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        requestId: requestIdFromSubmission(submissionId),
        serviceId: "printing",
        requestType: "service",
        name: "Test Customer",
        phone: "01000000000",
        quantity: 25,
      }),
    );
  });

  it("supports custom order requests", async () => {
    await submitServiceRequest(undefined, formData({ requestType: "custom_order" }));

    expect(serviceRequestRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ requestType: "custom_order" }),
    );
  });

  it("returns field errors for invalid input", async () => {
    const result = await submitServiceRequest(
      undefined,
      formData({ name: "A", description: "short", phone: "123" }),
    );

    expect(result?.status).toBe("error");
    if (result?.status === "error") {
      expect(result.fieldErrors?.name?.length).toBeGreaterThan(0);
      expect(result.fieldErrors?.description?.length).toBeGreaterThan(0);
      expect(result.fieldErrors?.phone?.length).toBeGreaterThan(0);
    }
    expect(serviceRequestRepository.create).not.toHaveBeenCalled();
  });

  it("enforces the review window", async () => {
    const result = await submitServiceRequest(
      undefined,
      formData({ openedAt: String(Date.now()) }),
    );

    expect(result).toEqual({
      status: "error",
      message: "Please take a moment to review, then try again.",
    });
  });

  it("rejects missing services", async () => {
    vi.mocked(getServices).mockResolvedValue([]);
    const result = await submitServiceRequest(undefined, formData());

    expect(result).toEqual({
      status: "error",
      message: "That service is no longer available.",
    });
  });

  it("returns a generic error when persistence fails", async () => {
    vi.mocked(serviceRequestRepository.create).mockRejectedValue(new Error("disk full"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const result = await submitServiceRequest(undefined, formData());

    expect(result).toEqual({
      status: "error",
      message: "We could not submit your request right now. Please try again in a moment.",
    });
    expect(consoleError).toHaveBeenCalled();
  });
});
