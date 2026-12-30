import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AddToCartButton } from "@/components/catalog/AddToCartButton";
import { renderWithProviders } from "./test-utils";

const product = {
  id: "zx-hoodie-001",
  slug: "zetaaxis-signature-hoodie",
  name: "ZetaAxis Signature Hoodie",
  price: 620,
  image: "/hero/hoodie.jpg",
  sizes: ["S", "L"],
  colors: [{ name: "Black" }, { name: "White" }],
  stockStatus: "in_stock" as const,
};

describe("AddToCartButton", () => {
  it("shows an aria-disabled label for out-of-stock products", () => {
    renderWithProviders(
      <AddToCartButton product={{ ...product, stockStatus: "out" }} />,
    );

    const label = screen.getByText("Out of stock");
    expect(label).toHaveAttribute("aria-disabled", "true");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("adds the first variant by default and shows a toast", async () => {
    renderWithProviders(<AddToCartButton product={product} />);

    await userEvent.click(screen.getByRole("button", { name: "Add to Cart" }));

    expect(screen.getByText("Added to cart")).toBeInTheDocument();
    await waitFor(() => {
      const stored = JSON.parse(
        window.localStorage.getItem("zetaaxis.cart.v1") ?? "[]",
      ) as Array<{ size: string; color: string; qty: number }>;
      expect(stored[0]).toMatchObject({ size: "S", color: "Black", qty: 1 });
    });
  });

  it("supports explicit variants, quantity, and labels", async () => {
    renderWithProviders(
      <AddToCartButton
        product={product}
        size="L"
        color="White"
        qty={3}
        label="Add bundle"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Add bundle" }));

    await waitFor(() => {
      const stored = JSON.parse(
        window.localStorage.getItem("zetaaxis.cart.v1") ?? "[]",
      ) as Array<{ size: string; color: string; qty: number }>;
      expect(stored[0]).toMatchObject({ size: "L", color: "White", qty: 3 });
    });
  });
});
