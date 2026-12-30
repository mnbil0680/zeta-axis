import {
  BadRequestException,
  InternalServerErrorException,
  type HttpException,
} from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CatalogService } from "../../src/catalog/catalog.service.js";
import { requestIdFromSubmission } from "../../src/common/ids.js";
import type { Service } from "../../src/common/types.js";
import type { ServiceRequestRepository } from "../../src/requests/requests.repository.js";
import { RequestsService } from "../../src/requests/requests.service.js";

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

function payload(overrides: Record<string, unknown> = {}) {
  return {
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
}

async function captureError(promise: Promise<unknown>): Promise<HttpException> {
  try {
    await promise;
  } catch (error) {
    return error as HttpException;
  }
  throw new Error("Expected the service call to reject");
}

let getServices: ReturnType<typeof vi.fn>;
let repository: { create: ReturnType<typeof vi.fn> };
let requestsService: RequestsService;

beforeEach(() => {
  getServices = vi.fn().mockResolvedValue([service]);
  repository = { create: vi.fn().mockResolvedValue(undefined) };
  requestsService = new RequestsService(
    { getServices } as unknown as CatalogService,
    repository as unknown as ServiceRequestRepository,
  );
});

describe("RequestsService.submitServiceRequest", () => {
  it("creates a request and returns its reference", async () => {
    const result = await requestsService.submitServiceRequest(payload());

    expect(result).toEqual({ requestId: requestIdFromSubmission(submissionId) });
    expect(repository.create).toHaveBeenCalledWith(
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
    await requestsService.submitServiceRequest(payload({ requestType: "custom_order" }));

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ requestType: "custom_order" }),
    );
  });

  it("returns field errors for invalid input", async () => {
    const error = await captureError(
      requestsService.submitServiceRequest(
        payload({ name: "A", description: "short", phone: "123" }),
      ),
    );

    expect(error).toBeInstanceOf(BadRequestException);
    expect(error.getResponse()).toMatchObject({
      message: "Please check the highlighted fields and try again.",
      fieldErrors: {
        name: expect.any(Array),
        description: expect.any(Array),
        phone: expect.any(Array),
      },
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("enforces the review window", async () => {
    const error = await captureError(
      requestsService.submitServiceRequest(payload({ openedAt: String(Date.now()) })),
    );

    expect(error.getResponse()).toEqual({
      message: "Please take a moment to review, then try again.",
    });
  });

  it("rejects missing services", async () => {
    getServices.mockResolvedValue([]);

    const error = await captureError(requestsService.submitServiceRequest(payload()));

    expect(error.getResponse()).toEqual({
      message: "That service is no longer available.",
    });
  });

  it("returns a generic error when persistence fails", async () => {
    repository.create.mockRejectedValue(new Error("disk full"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const error = await captureError(requestsService.submitServiceRequest(payload()));

    expect(error).toBeInstanceOf(InternalServerErrorException);
    expect(error.getResponse()).toEqual({
      message:
        "We could not submit your request right now. Please try again in a moment.",
    });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
