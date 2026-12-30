import type { CartLineInput, Catalog, PricedCart } from "../common/types.js";

export type OrderErrorCode =
  | "ITEM_UNAVAILABLE"
  | "OUT_OF_STOCK"
  | "INVALID_VARIANT"
  | "NO_SHIPPING_RATE"
  | "EMPTY_CART";

export class OrderError extends Error {
  code: OrderErrorCode;
  detail?: string;

  constructor(code: OrderErrorCode, detail?: string) {
    super(code);
    this.name = "OrderError";
    this.code = code;
    this.detail = detail;
  }
}

/**
 * Recomputes every price from the trusted catalogue. The client only sends
 * product IDs, variants and quantities; prices are never trusted.
 */
export function priceCart(
  items: CartLineInput[],
  catalog: Catalog,
  governorate: string,
): PricedCart {
  if (!items.length) throw new OrderError("EMPTY_CART");

  const lines = items.map((item) => {
    const product = catalog.products.find((candidate) => candidate.id === item.productId);
    if (!product || !product.isActive) {
      throw new OrderError("ITEM_UNAVAILABLE", item.productId);
    }
    if (product.stockStatus === "out") {
      throw new OrderError("OUT_OF_STOCK", product.name);
    }
    const size = product.sizes.length ? item.size : "";
    if (product.sizes.length && !product.sizes.includes(size)) {
      throw new OrderError("INVALID_VARIANT", product.name);
    }
    const color = product.colors.length ? item.color : "";
    if (product.colors.length && !product.colors.some((swatch) => swatch.name === color)) {
      throw new OrderError("INVALID_VARIANT", product.name);
    }
    const qty = Math.min(Math.max(1, Math.floor(item.qty)), 20);
    return {
      productId: product.id,
      size,
      color,
      qty,
      name: product.name,
      slug: product.slug,
      unitPrice: product.price,
      lineTotal: product.price * qty,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const rate = catalog.shipping.find((entry) => entry.governorate === governorate);
  if (!rate) throw new OrderError("NO_SHIPPING_RATE", governorate);

  const shippingFee =
    catalog.settings.freeShippingThreshold > 0 && subtotal >= catalog.settings.freeShippingThreshold
      ? 0
      : rate.fee;

  return {
    lines,
    subtotal,
    shipping: shippingFee,
    total: subtotal + shippingFee,
  };
}

export function orderErrorMessage(code: OrderErrorCode, detail?: string): string {
  switch (code) {
    case "OUT_OF_STOCK":
      return `${detail ?? "An item"} is no longer available. Please remove it from your cart.`;
    case "ITEM_UNAVAILABLE":
      return "An item in your cart is no longer available. Please review your cart.";
    case "INVALID_VARIANT":
      return `Please choose a valid size and colour for ${detail ?? "each item"}.`;
    case "NO_SHIPPING_RATE":
      return "We do not deliver to that governorate yet. Please choose another.";
    case "EMPTY_CART":
      return "Your cart is empty.";
    default:
      return "We could not place your order. Please try again.";
  }
}
