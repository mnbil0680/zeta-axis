import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { normalisePhone } from '../common/phone.js';
import type { OrderStatus, OrderType } from '../common/status.js';
import type { PricedCart } from '../common/types.js';

export type OrderCustomer = {
  name: string;
  phone: string;
  email?: string;
};

export type OrderAddress = {
  governorate: string;
  city: string;
  line: string;
  notes?: string;
};

export type OrderLine = {
  productId: string;
  slug: string;
  name: string;
  unitPrice: number;
  qty: number;
  size: string;
  color: string;
  lineTotal: number;
};

export type NewOrder = {
  orderId: string;
  submissionId: string;
  createdAt: string;
  orderType: OrderType;
  customer: OrderCustomer;
  address: OrderAddress;
  paymentMethod: "cod";
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  itemsSummary: string;
  etaDate: string;
};

export type TrackedOrder = NewOrder & {
  status: OrderStatus;
  timestamps: Partial<Record<OrderStatus, string>>;
};

export interface OrderRepository {
  exists(orderId: string): Promise<boolean>;
  create(order: NewOrder): Promise<void>;
  findForTracking(orderId: string): Promise<TrackedOrder | null>;
  list(): Promise<TrackedOrder[]>;
  updateStatus(
    orderId: string,
    status: OrderStatus,
    timestamp: string,
  ): Promise<TrackedOrder | null>;
}

const DEFAULT_STORE_PATH = path.resolve(
  process.env.ZETAAXIS_DATA_DIR ?? path.join(process.cwd(), ".data"),
  "orders.json",
);

type StoredOrder = TrackedOrder;

function seedOrders(): StoredOrder[] {
  const now = new Date();
  const daysFromNow = (days: number) => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    return date.toISOString();
  };
  return [
    {
      orderId: "ZA-7K2M9Q4T",
      submissionId: "demo-submission",
      createdAt: daysFromNow(-4),
      orderType: "custom",
      customer: {
        name: "Demo Customer",
        phone: "+201000000000",
        email: "demo@zetaaxis.example",
      },
      address: {
        governorate: "Cairo",
        city: "New Cairo",
        line: "12 Example Street, Building 4",
        notes: "Demo order seeded for tracking previews.",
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
      etaDate: daysFromNow(3),
      status: "quality_check",
      timestamps: {
        received: daysFromNow(-4),
        confirmed: daysFromNow(-3),
        design_approved: daysFromNow(-3),
        in_production: daysFromNow(-2),
        quality_check: daysFromNow(-1),
      },
    },
  ];
}

async function readAll(storePath: string): Promise<StoredOrder[]> {
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return seedOrders();
    return parsed as StoredOrder[];
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      const seeded = seedOrders();
      await persist(storePath, seeded);
      return seeded;
    }
    console.error("[orders] could not read store:", error);
    return [];
  }
}

async function persist(storePath: string, orders: StoredOrder[]): Promise<void> {
  await mkdir(path.dirname(storePath), { recursive: true });
  const tempPath = `${storePath}.${process.pid}.tmp`;
  await writeFile(tempPath, JSON.stringify(orders, null, 2), "utf8");
  await rename(tempPath, storePath);
}

export function createFileOrderRepository(storePath: string): OrderRepository {
  /** Serialises writes so two concurrent submits cannot clobber the JSON file. */
  let writeQueue: Promise<unknown> = Promise.resolve();

  function serialise<T>(task: () => Promise<T>): Promise<T> {
    const run = writeQueue.then(task, task);
    writeQueue = run.catch(() => undefined);
    return run;
  }

  return {
    async exists(orderId) {
      const orders = await readAll(storePath);
      return orders.some((order) => order.orderId === orderId);
    },

    async create(order) {
      await serialise(async () => {
        const orders = await readAll(storePath);
        if (orders.some((entry) => entry.orderId === order.orderId)) return;
        const tracked: TrackedOrder = {
          ...order,
          customer: { ...order.customer, phone: normalisePhone(order.customer.phone) },
          status: "received",
          timestamps: { received: order.createdAt },
        };
        orders.push(tracked);
        await persist(storePath, orders);
      });
    },

    async findForTracking(orderId) {
      const orders = await readAll(storePath);
      return orders.find((order) => order.orderId === orderId) ?? null;
    },

    async list() {
      const orders = await readAll(storePath);
      return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async updateStatus(orderId, status, timestamp) {
      return serialise(async () => {
        const orders = await readAll(storePath);
        const index = orders.findIndex((order) => order.orderId === orderId);
        if (index === -1) return null;
        const current = orders[index];
        const updated: TrackedOrder = {
          ...current,
          status,
          timestamps: {
            ...current.timestamps,
            [status]: timestamp,
          },
        };
        orders[index] = updated;
        await persist(storePath, orders);
        return updated;
      });
    },
  };
}

export const localOrderRepository = createFileOrderRepository(DEFAULT_STORE_PATH);

/** Swappable seam: replace with a Google Sheets implementation (docs/04 §6.4). */
export const orderRepository: OrderRepository = localOrderRepository;

export function summariseLines(lines: OrderLine[]): string {
  return lines
    .map((line) => {
      const variant = [line.size, line.color].filter(Boolean).join(", ");
      return `${line.qty}× ${line.name}${variant ? ` (${variant})` : ""}`;
    })
    .join("; ");
}

export function linesFromPricedCart(priced: PricedCart): OrderLine[] {
  return priced.lines.map((line) => ({
    productId: line.productId,
    slug: line.slug,
    name: line.name,
    unitPrice: line.unitPrice,
    qty: line.qty,
    size: line.size,
    color: line.color,
    lineTotal: line.lineTotal,
  }));
}
