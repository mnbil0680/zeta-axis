import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useCart } from "@/components/cart/CartProvider";
import { cartItem, renderWithProviders, seedCart } from "./test-utils";

function CartProbe() {
  const cart = useCart();
  return (
    <div>
      <p data-testid="count">{cart.count}</p>
      <p data-testid="subtotal">{cart.subtotal}</p>
      <p data-testid="hydrated">{String(cart.hydrated)}</p>
      <p data-testid="items">
        {cart.items.map((item) => `${item.name}:${item.qty}`).join("|")}
      </p>
      <button type="button" onClick={() => cart.add(cartItem())}>
        Add hoodie
      </button>
      <button
        type="button"
        onClick={() => cart.add(cartItem({ size: "M", color: "White", qty: 2 }))}
      >
        Add white M
      </button>
      <button type="button" onClick={() => cart.setQty(cart.keyOf(cartItem()), 99)}>
        Set qty 99
      </button>
      <button type="button" onClick={() => cart.setQty(cart.keyOf(cartItem()), -5)}>
        Set qty -5
      </button>
      <button type="button" onClick={() => cart.remove(cart.keyOf(cartItem()))}>
        Remove hoodie
      </button>
      <button type="button" onClick={() => cart.clear()}>
        Clear
      </button>
    </div>
  );
}

describe("CartProvider", () => {
  it("starts empty and becomes hydrated", async () => {
    renderWithProviders(<CartProbe />);

    await waitFor(() =>
      expect(screen.getByTestId("hydrated")).toHaveTextContent("true"),
    );
    expect(screen.getByTestId("count")).toHaveTextContent("0");
    expect(screen.getByTestId("subtotal")).toHaveTextContent("0");
  });

  it("adds, merges, and computes counts and subtotals", async () => {
    renderWithProviders(<CartProbe />);
    await waitFor(() => expect(screen.getByTestId("hydrated")).toHaveTextContent("true"));

    await userEvent.click(screen.getByRole("button", { name: "Add hoodie" }));
    expect(screen.getByTestId("count")).toHaveTextContent("1");
    expect(screen.getByTestId("subtotal")).toHaveTextContent("620");

    await userEvent.click(screen.getByRole("button", { name: "Add hoodie" }));
    expect(screen.getByTestId("count")).toHaveTextContent("2");
    expect(screen.getByTestId("items")).toHaveTextContent("ZetaAxis Signature Hoodie:2");

    await userEvent.click(screen.getByRole("button", { name: "Add white M" }));
    expect(screen.getByTestId("count")).toHaveTextContent("4");
    expect(screen.getByTestId("subtotal")).toHaveTextContent("2480");
  });

  it("clamps quantities to 1–20", async () => {
    renderWithProviders(<CartProbe />);
    await waitFor(() => expect(screen.getByTestId("hydrated")).toHaveTextContent("true"));
    await userEvent.click(screen.getByRole("button", { name: "Add hoodie" }));

    await userEvent.click(screen.getByRole("button", { name: "Set qty 99" }));
    expect(screen.getByTestId("items")).toHaveTextContent(":20");

    await userEvent.click(screen.getByRole("button", { name: "Set qty -5" }));
    expect(screen.getByTestId("items")).toHaveTextContent(":1");
  });

  it("removes and clears items", async () => {
    renderWithProviders(<CartProbe />);
    await waitFor(() => expect(screen.getByTestId("hydrated")).toHaveTextContent("true"));
    await userEvent.click(screen.getByRole("button", { name: "Add hoodie" }));

    await userEvent.click(screen.getByRole("button", { name: "Remove hoodie" }));
    expect(screen.getByTestId("count")).toHaveTextContent("0");

    await userEvent.click(screen.getByRole("button", { name: "Add hoodie" }));
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByTestId("items")).toBeEmptyDOMElement();
  });

  it("reads a valid stored cart and ignores corrupt or invalid entries", async () => {
    seedCart([cartItem({ qty: 3 })]);
    const { unmount } = renderWithProviders(<CartProbe />);
    await waitFor(() => expect(screen.getByTestId("hydrated")).toHaveTextContent("true"));
    expect(screen.getByTestId("count")).toHaveTextContent("3");
    unmount();

    window.localStorage.setItem("zetaaxis.cart.v1", "{bad-json");
    renderWithProviders(<CartProbe />);
    await waitFor(() => expect(screen.getByTestId("hydrated")).toHaveTextContent("true"));
    expect(screen.getByTestId("count")).toHaveTextContent("0");
  });

  it("persists changes to localStorage", async () => {
    renderWithProviders(<CartProbe />);
    await waitFor(() => expect(screen.getByTestId("hydrated")).toHaveTextContent("true"));
    await userEvent.click(screen.getByRole("button", { name: "Add hoodie" }));

    await waitFor(() => {
      const stored = JSON.parse(
        window.localStorage.getItem("zetaaxis.cart.v1") ?? "[]",
      ) as unknown[];
      expect(stored).toHaveLength(1);
    });
  });

  it("keeps working when storage writes fail", async () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });
    renderWithProviders(<CartProbe />);
    await waitFor(() => expect(screen.getByTestId("hydrated")).toHaveTextContent("true"));

    await userEvent.click(screen.getByRole("button", { name: "Add hoodie" }));
    expect(screen.getByTestId("count")).toHaveTextContent("1");
    setItem.mockRestore();
  });
});

describe("useCart outside a provider", () => {
  it("throws a helpful error", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(() => render(<CartProbe />)).toThrow("useCart must be used inside <CartProvider>");
    consoleError.mockRestore();
  });
});
