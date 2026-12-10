import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClearCartOnMount } from "@/components/cart/ClearCartOnMount";
import { ProductImage } from "@/components/catalog/ProductImage";
import { Providers } from "@/components/Providers";
import { StatusChip } from "@/components/ui/Badge";
import { useCart } from "@/components/cart/CartProvider";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { cartItem, renderWithProviders, seedCart } from "./test-utils";

function CartProbe() {
  const { items, hydrated } = useCart();
  return (
    <span data-testid="cart-probe">
      {hydrated ? "hydrated" : "pending"}:{items.length}
    </span>
  );
}

describe("Providers", () => {
  it("wraps children in the toast and cart providers", async () => {
    render(
      <Providers>
        <CartProbe />
      </Providers>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("cart-probe")).toHaveTextContent("hydrated:0"),
    );
  });
});

describe("ClearCartOnMount", () => {
  it("empties a persisted cart once hydration completes", async () => {
    seedCart([cartItem(), cartItem({ productId: "zx-cap-003", qty: 2 })]);
    renderWithProviders(
      <>
        <ClearCartOnMount />
        <CartProbe />
      </>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("cart-probe")).toHaveTextContent("hydrated:0"),
    );
    expect(JSON.parse(window.localStorage.getItem("zetaaxis.cart.v1") ?? "[]")).toEqual([]);
  });
});

describe("useHydrated", () => {
  it("switches from pending to hydrated after mount", async () => {
    const { result } = renderHook(() => useHydrated());
    await waitFor(() => expect(result.current).toBe(true));
  });
});

describe("ProductImage", () => {
  it("renders a category fallback when no source exists", () => {
    render(
      <ProductImage
        alt="ZetaAxis Signature Hoodie"
        name="ZetaAxis Signature Hoodie"
        categoryId="apparel"
        sizes="200px"
      />,
    );

    expect(
      screen.getByRole("img", { name: "ZetaAxis Signature Hoodie" }),
    ).toBeInTheDocument();
    expect(screen.getByText("ZetaAxis")).toBeInTheDocument();
  });

  it("renders local and proxied image sources", () => {
    const { rerender } = render(
      <ProductImage src="/products/hoodie.jpg" alt="Hoodie" sizes="200px" />,
    );
    expect(screen.getByRole("img", { name: "Hoodie" })).toHaveAttribute(
      "src",
      "/products/hoodie.jpg",
    );

    rerender(<ProductImage src="drive-file-id" alt="Remote" sizes="200px" />);
    expect(screen.getByRole("img", { name: "Remote" })).toHaveAttribute(
      "src",
      "/api/media/drive-file-id",
    );
  });
});

describe("StatusChip", () => {
  it("renders optional status dots and tone classes", () => {
    const { rerender } = render(<StatusChip label="In production" tone="info" />);
    expect(screen.getByText("In production")).toBeInTheDocument();
    expect(screen.getByText("In production").querySelector("span")).toHaveClass(
      "bg-info",
    );

    rerender(<StatusChip label="Delivered" tone="success" showDot={false} />);
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(screen.getByText("Delivered").querySelector("span")).toBeNull();
  });
});
