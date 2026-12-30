import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement } from "react";
import { CartProvider } from "@/components/cart/CartProvider";
import { ToastProvider } from "@/components/ui/Toast";
import type { CartItem } from "@/components/cart/CartProvider";

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  return render(
    <ToastProvider>
      <CartProvider>{ui}</CartProvider>
    </ToastProvider>,
    options,
  );
}

export function cartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    productId: "zx-hoodie-001",
    slug: "zetaaxis-signature-hoodie",
    name: "ZetaAxis Signature Hoodie",
    price: 620,
    image: "/hero/hoodie.jpg",
    size: "L",
    color: "Black",
    qty: 1,
    ...overrides,
  };
}

export function seedCart(items: CartItem[]) {
  window.localStorage.setItem("zetaaxis.cart.v1", JSON.stringify(items));
}
