import { describe, expect, it } from "vitest";
import type { Catalog, Product } from "../../src/common/types.js";
import {
  OrderError,
  orderErrorMessage,
  priceCart,
  type OrderErrorCode,
} from "../../src/orders/pricing.js";

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "zx-hoodie-001",
    slug: "hoodie",
    name: "Hoodie",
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
    shipping: [{ governorate: "Cairo", fee: 45, etaMinDays: 1, etaMaxDays: 3 }],
    settings: {
      supportPhone: "01000000000",
      supportWhatsapp: "01000000000",
      supportEmail: "support@example.com",
      freeShippingThreshold: 1000,
    },
    ...overrides,
  };
}

function expectOrderError(fn: () => unknown, code: OrderErrorCode) {
  try {
    fn();
    throw new Error("Expected an OrderError");
  } catch (error) {
    expect(error).toBeInstanceOf(OrderError);
    expect((error as OrderError).code).toBe(code);
  }
}

describe("priceCart", () => {
  it("prices lines from the trusted catalogue", () => {
    const priced = priceCart(
      [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 2 }],
      catalog(),
      "Cairo",
    );

    expect(priced.lines[0]).toMatchObject({
      productId: "zx-hoodie-001",
      size: "L",
      color: "Black",
      qty: 2,
      unitPrice: 620,
      lineTotal: 1240,
    });
    expect(priced.subtotal).toBe(1240);
    expect(priced.shipping).toBe(0);
    expect(priced.total).toBe(1240);
  });

  it("clamps quantities and defaults variants for products without variants", () => {
    const noVariants = product({ id: "mug", sizes: [], colors: [] });
    const priced = priceCart(
      [{ productId: "mug", size: "ignored", color: "ignored", qty: 45.8 }],
      catalog({ products: [noVariants] }),
      "Cairo",
    );

    expect(priced.lines[0]?.qty).toBe(20);
    expect(priced.lines[0]?.size).toBe("");
    expect(priced.lines[0]?.color).toBe("");
  });

  it("clamps quantities below one", () => {
    const priced = priceCart(
      [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: -4 }],
      catalog(),
      "Cairo",
    );

    expect(priced.lines[0]?.qty).toBe(1);
  });

  it("charges shipping below the free threshold", () => {
    const priced = priceCart(
      [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 1 }],
      catalog(),
      "Cairo",
    );

    expect(priced.shipping).toBe(45);
    expect(priced.total).toBe(665);
  });

  it("throws for an empty cart", () => {
    expectOrderError(() => priceCart([], catalog(), "Cairo"), "EMPTY_CART");
  });

  it("throws for unavailable, inactive, and out-of-stock products", () => {
    expectOrderError(
      () =>
        priceCart(
          [{ productId: "missing", size: "", color: "", qty: 1 }],
          catalog(),
          "Cairo",
        ),
      "ITEM_UNAVAILABLE",
    );

    expectOrderError(
      () =>
        priceCart(
          [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 1 }],
          catalog({ products: [product({ isActive: false })] }),
          "Cairo",
        ),
      "ITEM_UNAVAILABLE",
    );

    expectOrderError(
      () =>
        priceCart(
          [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 1 }],
          catalog({ products: [product({ stockStatus: "out" })] }),
          "Cairo",
        ),
      "OUT_OF_STOCK",
    );
  });

  it("throws for invalid size and colour variants", () => {
    expectOrderError(
      () =>
        priceCart(
          [{ productId: "zx-hoodie-001", size: "XXL", color: "Black", qty: 1 }],
          catalog(),
          "Cairo",
        ),
      "INVALID_VARIANT",
    );

    expectOrderError(
      () =>
        priceCart(
          [{ productId: "zx-hoodie-001", size: "L", color: "Red", qty: 1 }],
          catalog(),
          "Cairo",
        ),
      "INVALID_VARIANT",
    );
  });

  it("throws when the governorate has no shipping rate", () => {
    expectOrderError(
      () =>
        priceCart(
          [{ productId: "zx-hoodie-001", size: "L", color: "Black", qty: 1 }],
          catalog(),
          "Alexandria",
        ),
      "NO_SHIPPING_RATE",
    );
  });
});

describe("orderErrorMessage", () => {
  it("returns helpful messages for every error code", () => {
    expect(orderErrorMessage("OUT_OF_STOCK", "Hoodie")).toContain("Hoodie");
    expect(orderErrorMessage("ITEM_UNAVAILABLE")).toContain("no longer available");
    expect(orderErrorMessage("INVALID_VARIANT", "Hoodie")).toContain("Hoodie");
    expect(orderErrorMessage("NO_SHIPPING_RATE")).toContain("governorate");
    expect(orderErrorMessage("EMPTY_CART")).toContain("empty");
    expect(orderErrorMessage("UNKNOWN" as OrderErrorCode)).toContain("try again");
  });
});
