import {
  BadRequestException,
  InternalServerErrorException,
  type HttpException,
} from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CatalogService } from "../../src/catalog/catalog.service.js";
import { orderIdFromSubmission } from "../../src/common/ids.js";
import type { Catalog, Product } from "../../src/common/types.js";
import type { OrderRepository } from "../../src/orders/orders.repository.js";
import { OrdersService } from "../../src/orders/orders.service.js";
import { signOrderToken } from "../../src/orders/tokens.js";

const submissionId = "123e4567-e89b-42d3-a456-426614174000";

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "zx-hoodie-001",
    slug: "zetaaxis-signature-hoodie",
    name: "ZetaAxis Signature Hoodie",
    subtitle: "Hoodie",
    description: "Hoodie",
    categoryId: "apparel",
    shopId: "zetaaxis",
    shopName: "ZetaAxis",
    designType: "originals",
    price: 620,
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Black", hex: "#000" },
      { name: "White", hex: "#fff" },
    ],
    images: ["/hero/hoodie.jpg"],
    stockStatus: "in_stock",
    isCustomizable: true,
    isFeatured: true,
    isActive: true,
    tags: [],
    createdAt: "2026-01-01",
    ...overrides,
  };
}

function catalog(overrides: Partial<Catalog> = {}): Catalog {
  return {
    products: [product()],
    categories: [],
    services: [],
    shipping: [{ governorate: "Cairo", fee: 45, etaMinDays: 1, etaMaxDays: 2 }],
    settings: {
      supportPhone: "01000000000",
      supportWhatsapp: "01000000000",
      supportEmail: "support@example.com",
      freeShippingThreshold: 1000,
    },
    ...overrides,
  };
}

function checkoutPayload(overrides: Record<string, unknown> = {}) {
  return {
    submissionId,
    name: "Test Shopper",
    phone: "01000000000",
    email: "shopper@example.com",
    governorate: "Cairo",
    city: "New Cairo",
    address: "12 Test Street, Building 4",
    notes: "",
    paymentMethod: "cod",
    honeypot: "",
    openedAt: String(Date.now() - 5000),
    items: [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 1 }],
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

let getCatalog: ReturnType<typeof vi.fn>;
let repository: {
  exists: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  findForTracking: ReturnType<typeof vi.fn>;
};
let service: OrdersService;

beforeEach(() => {
  getCatalog = vi.fn().mockResolvedValue(catalog());
  repository = {
    exists: vi.fn().mockResolvedValue(false),
    create: vi.fn().mockResolvedValue(undefined),
    findForTracking: vi.fn().mockResolvedValue(null),
  };
  service = new OrdersService(
    { getCatalog } as unknown as CatalogService,
    repository as unknown as OrderRepository,
  );
});

describe("OrdersService.submitOrder", () => {
  it("creates an order and returns its signed token", async () => {
    const result = await service.submitOrder(checkoutPayload());

    const orderId = orderIdFromSubmission(submissionId);
    expect(result).toEqual({ orderId, token: signOrderToken(orderId) });
    expect(repository.exists).toHaveBeenCalledWith(orderId);
    expect(repository.create).toHaveBeenCalledTimes(1);
    const created = repository.create.mock.calls[0]?.[0];
    expect(created).toMatchObject({
      orderId,
      orderType: "custom",
      subtotal: 620,
      shipping: 45,
      total: 665,
      paymentMethod: "cod",
      customer: { name: "Test Shopper", phone: "01000000000" },
    });
  });

  it("uses ready-made order type when nothing is customisable", async () => {
    getCatalog.mockResolvedValue(catalog({ products: [product({ isCustomizable: false })] }));

    await service.submitOrder(checkoutPayload());

    expect(repository.create.mock.calls[0]?.[0].orderType).toBe("ready_made");
  });

  it("does not create a duplicate when the order already exists", async () => {
    repository.exists.mockResolvedValue(true);

    await service.submitOrder(checkoutPayload());

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("applies free shipping at the threshold", async () => {
    const result = await service.submitOrder(
      checkoutPayload({
        items: [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 2 }],
      }),
    );

    expect(result.orderId).toBeTruthy();
    expect(repository.create.mock.calls[0]?.[0]).toMatchObject({
      subtotal: 1240,
      shipping: 0,
      total: 1240,
    });
  });

  it("returns field errors for invalid details", async () => {
    const error = await captureError(service.submitOrder(checkoutPayload({ name: "A" })));

    expect(error).toBeInstanceOf(BadRequestException);
    expect(error.getResponse()).toMatchObject({
      message: "Please check the highlighted fields and try again.",
      fieldErrors: { name: expect.any(Array) },
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("returns a field error for an empty cart", async () => {
    const error = await captureError(service.submitOrder(checkoutPayload({ items: [] })));

    expect(error).toBeInstanceOf(BadRequestException);
    expect(error.getResponse()).toMatchObject({
      fieldErrors: { items: expect.any(Array) },
    });
  });

  it("enforces the review window", async () => {
    const error = await captureError(
      service.submitOrder(checkoutPayload({ openedAt: String(Date.now() - 500) })),
    );

    expect(error).toBeInstanceOf(BadRequestException);
    expect(error.getResponse()).toEqual({
      message: "Please take a moment to review your order, then try again.",
    });
  });

  it("returns catalogue errors for unavailable items and shipping", async () => {
    const unavailable = await captureError(
      service.submitOrder(
        checkoutPayload({
          items: [{ productId: "missing", size: "", color: "", qty: 1 }],
        }),
      ),
    );
    expect(unavailable).toBeInstanceOf(BadRequestException);

    getCatalog.mockResolvedValue(catalog({ products: [product({ stockStatus: "out" })] }));
    const out = await captureError(service.submitOrder(checkoutPayload()));
    expect((out.getResponse() as { message: string }).message).toContain(
      "no longer available",
    );

    getCatalog.mockResolvedValue(catalog());
    const noShipping = await captureError(
      service.submitOrder(checkoutPayload({ governorate: "Atlantis" })),
    );
    expect((noShipping.getResponse() as { message: string }).message).toContain(
      "governorate",
    );
  });

  it("returns a generic error when the repository fails", async () => {
    repository.create.mockRejectedValue(new Error("disk full"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const error = await captureError(service.submitOrder(checkoutPayload()));

    expect(error).toBeInstanceOf(InternalServerErrorException);
    expect(error.getResponse()).toEqual({
      message: "We could not place your order right now. Please try again in a moment.",
    });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe("OrdersService.lookupOrder", () => {
  it("returns the order id and signed token when the phone matches", async () => {
    repository.findForTracking.mockResolvedValue({
      orderId: "ZA-7K2M9Q4T",
      customer: { name: "Demo", phone: "+201000000000" },
    });

    await expect(
      service.lookupOrder({ orderId: "za-7k2m9q4t", phone: "01000000000" }),
    ).resolves.toEqual({
      orderId: "ZA-7K2M9Q4T",
      token: signOrderToken("ZA-7K2M9Q4T"),
    });
  });

  it("normalises phone formats before comparing", async () => {
    repository.findForTracking.mockResolvedValue({
      orderId: "ZA-7K2M9Q4T",
      customer: { name: "Demo", phone: "+201000000000" },
    });

    await expect(
      service.lookupOrder({ orderId: "ZA-7K2M9Q4T", phone: "201000000000" }),
    ).resolves.toMatchObject({ orderId: "ZA-7K2M9Q4T" });
  });

  it("returns the first validation error", async () => {
    const error = await captureError(
      service.lookupOrder({ orderId: "bad-id", phone: "123" }),
    );

    expect(error).toBeInstanceOf(BadRequestException);
    expect((error.getResponse() as { message: string }).message).toContain(
      "valid order ID",
    );
    expect(repository.findForTracking).not.toHaveBeenCalled();
  });

  it("rejects unknown orders and mismatched phone numbers", async () => {
    await expect(
      service.lookupOrder({ orderId: "ZA-7K2M9Q4T", phone: "01000000000" }),
    ).rejects.toMatchObject({ status: 404 });

    repository.findForTracking.mockResolvedValue({
      orderId: "ZA-7K2M9Q4T",
      customer: { name: "Demo", phone: "+201111111111" },
    });
    await expect(
      service.lookupOrder({ orderId: "ZA-7K2M9Q4T", phone: "01000000000" }),
    ).rejects.toMatchObject({ status: 404 });
  });
});

describe("OrdersService.getTracking", () => {
  const order = {
    orderId: "ZA-7K2M9Q4T",
    submissionId: "demo",
    createdAt: "2026-01-01T00:00:00.000Z",
    orderType: "ready_made",
    customer: { name: "Demo", phone: "+201000000000" },
    address: { governorate: "Cairo", city: "New Cairo", line: "Street" },
    paymentMethod: "cod",
    lines: [],
    subtotal: 0,
    shipping: 0,
    total: 0,
    itemsSummary: "",
    etaDate: "2026-01-05T00:00:00.000Z",
    status: "received",
    timestamps: { received: "2026-01-01T00:00:00.000Z" },
  };

  it("returns order, tracking token, timeline, and status metadata", async () => {
    repository.findForTracking.mockResolvedValue(order);

    const result = await service.getTracking(
      order.orderId,
      signOrderToken(order.orderId),
    );

    expect(result.order).toEqual(order);
    expect(result.trackingToken).toBe(signOrderToken(order.orderId));
    expect(result.timeline.map((step) => step.key)).toEqual([
      "received",
      "confirmed",
      "out_for_delivery",
      "delivered",
    ]);
    expect(result.statusMeta.label).toBe("Order Received");
  });

  it("rejects invalid tokens and missing orders with 404", async () => {
    await expect(
      service.getTracking(order.orderId, "wrong-token"),
    ).rejects.toMatchObject({ status: 404 });

    repository.findForTracking.mockResolvedValue(null);
    await expect(
      service.getTracking(order.orderId, signOrderToken(order.orderId)),
    ).rejects.toMatchObject({ status: 404 });
  });
});
