import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CartView } from "@/components/cart/CartView";
import { cartItem, renderWithProviders, seedCart } from "./test-utils";

async function renderCart(items = [cartItem()]) {
  seedCart(items);
  const result = renderWithProviders(<CartView freeShippingThreshold={1500} />);
  await waitFor(() =>
    expect(screen.queryByText("Your cart is empty")).not.toBeInTheDocument(),
  );
  return result;
}

describe("CartView", () => {
  it("shows an empty state with a shopping link", async () => {
    renderWithProviders(<CartView freeShippingThreshold={1500} />);

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument(),
    );
    expect(screen.getByRole("link", { name: "Start shopping" })).toHaveAttribute(
      "href",
      "/store",
    );
  });

  it("renders item details, variants, totals, and the checkout link", async () => {
    await renderCart();

    expect(screen.getAllByRole("link", { name: "ZetaAxis Signature Hoodie" })[0]).toHaveAttribute(
      "href",
      "/products/zetaaxis-signature-hoodie",
    );
    expect(screen.getByText("Size L · Black")).toBeInTheDocument();
    expect(screen.getAllByText("EGP 620").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Proceed to checkout" })).toHaveAttribute(
      "href",
      "/checkout",
    );
  });

  it("updates quantity and the free-shipping message", async () => {
    await renderCart();

    expect(screen.getByText("Spend EGP 880 more for free delivery.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /increase quantity/i }));
    expect(screen.getByText("Spend EGP 260 more for free delivery.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /increase quantity/i }));
    expect(screen.getByText("You qualify for free delivery.")).toBeInTheDocument();
  });

  it("disables decrement at one and removes the item with a toast", async () => {
    await renderCart();

    expect(screen.getByRole("button", { name: /decrease quantity/i })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.getByText("Removed from cart")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument();
  });

  it("clears the cart", async () => {
    await renderCart([cartItem(), cartItem({ size: "M", color: "White" })]);

    await userEvent.click(screen.getByRole("button", { name: "Clear cart" }));
    expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument();
  });

  it("falls back to one size for items without variants", async () => {
    await renderCart([cartItem({ size: "", color: "" })]);

    expect(screen.getByText("One size")).toBeInTheDocument();
  });
});
