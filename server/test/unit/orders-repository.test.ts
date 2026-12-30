import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createFileOrderRepository,
  linesFromPricedCart,
  summariseLines,
  type NewOrder,
  type OrderLine,
} from "../../src/orders/orders.repository.js";
import type { PricedCart } from "../../src/common/types.js";

let directory: string;
let storePath: string;

beforeEach(async () => {
  directory = await mkdtemp(path.join(tmpdir(), "zetaaxis-orders-"));
  storePath = path.join(directory, "orders.json");
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(directory, { recursive: true, force: true });
});

function newOrder(overrides: Partial<NewOrder> = {}): NewOrder {
  return {
    orderId: "ZA-TEST0001",
    submissionId: "submission-1",
    createdAt: "2026-01-01T10:00:00.000Z",
    orderType: "ready_made",
    customer: {
      name: "Test Customer",
      phone: "01000000000",
    },
    address: {
      governorate: "Cairo",
      city: "New Cairo",
      line: "12 Test Street",
    },
    paymentMethod: "cod",
    lines: [
      {
        productId: "zx-hoodie-001",
        slug: "zetaaxis-signature-hoodie",
        name: "ZetaAxis Signature Hoodie",
        unitPrice: 620,
        qty: 1,
        size: "L",
        color: "Black",
        lineTotal: 620,
      },
    ],
    subtotal: 620,
    shipping: 45,
    total: 665,
    itemsSummary: "1× ZetaAxis Signature Hoodie (L, Black)",
    etaDate: "2026-01-05T10:00:00.000Z",
    ...overrides,
  };
}

async function readStored(): Promise<unknown[]> {
  return JSON.parse(await readFile(storePath, "utf8")) as unknown[];
}

describe("createFileOrderRepository", () => {
  it("seeds the demo order when the store does not exist", async () => {
    const repository = createFileOrderRepository(storePath);

    const order = await repository.findForTracking("ZA-7K2M9Q4T");

    expect(order).not.toBeNull();
    expect(order?.status).toBe("quality_check");
    expect(order?.customer.phone).toBe("+201000000000");
    expect(await repository.exists("ZA-7K2M9Q4T")).toBe(true);
    expect(await readStored()).toHaveLength(1);
  });

  it("creates a received order and normalises the phone", async () => {
    const repository = createFileOrderRepository(storePath);
    await repository.findForTracking("ZA-7K2M9Q4T");

    await repository.create(newOrder({ customer: { name: "Test", phone: "010 1234 5678" } }));

    const order = await repository.findForTracking("ZA-TEST0001");
    expect(order).toMatchObject({
      orderId: "ZA-TEST0001",
      status: "received",
      timestamps: { received: "2026-01-01T10:00:00.000Z" },
    });
    expect(order?.customer.phone).toBe("+201012345678");
  });

  it("is idempotent for duplicate order IDs", async () => {
    const repository = createFileOrderRepository(storePath);
    await repository.create(newOrder({ customer: { name: "First", phone: "01000000000" } }));
    await repository.create(newOrder({ customer: { name: "Second", phone: "01100000000" } }));

    const order = await repository.findForTracking("ZA-TEST0001");
    expect(order?.customer.name).toBe("First");
    expect((await readStored()).filter((entry) => (entry as NewOrder).orderId === "ZA-TEST0001")).toHaveLength(1);
  });

  it("serialises concurrent creates without losing records", async () => {
    const repository = createFileOrderRepository(storePath);
    await repository.findForTracking("ZA-7K2M9Q4T");

    await Promise.all(
      Array.from({ length: 8 }, (_, index) =>
        repository.create(
          newOrder({
            orderId: `ZA-CONCURRENT${index}`,
            submissionId: `submission-${index}`,
          }),
        ),
      ),
    );

    expect(await readStored()).toHaveLength(9);
    expect(await repository.exists("ZA-CONCURRENT7")).toBe(true);
  });

  it("treats a corrupt store as empty and logs the read failure", async () => {
    await writeFile(storePath, "{not-json", "utf8");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const repository = createFileOrderRepository(storePath);

    expect(await repository.findForTracking("ZA-7K2M9Q4T")).toBeNull();
    expect(await repository.exists("ZA-7K2M9Q4T")).toBe(false);
    expect(consoleError).toHaveBeenCalled();
  });
});

describe("order line helpers", () => {
  it("summarises lines with variants", () => {
    const lines: OrderLine[] = [
      {
        productId: "a",
        slug: "a",
        name: "Hoodie",
        unitPrice: 620,
        qty: 2,
        size: "L",
        color: "Black",
        lineTotal: 1240,
      },
      {
        productId: "b",
        slug: "b",
        name: "Mug",
        unitPrice: 150,
        qty: 1,
        size: "",
        color: "",
        lineTotal: 150,
      },
    ];

    expect(summariseLines(lines)).toBe("2× Hoodie (L, Black); 1× Mug");
    expect(summariseLines([])).toBe("");
  });

  it("maps a priced cart to order lines", () => {
    const priced: PricedCart = {
      lines: [
        {
          productId: "a",
          size: "M",
          color: "White",
          qty: 2,
          name: "Tee",
          slug: "tee",
          unitPrice: 320,
          lineTotal: 640,
        },
      ],
      subtotal: 640,
      shipping: 45,
      total: 685,
    };

    expect(linesFromPricedCart(priced)).toEqual([
      {
        productId: "a",
        slug: "tee",
        name: "Tee",
        unitPrice: 320,
        qty: 2,
        size: "M",
        color: "White",
        lineTotal: 640,
      },
    ]);
  });
});
