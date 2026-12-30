import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ProductPurchasePanel } from "@/components/product/ProductPurchasePanel";
import { renderWithProviders } from "./test-utils";

const product = {
  id: "zx-hoodie-001",
  slug: "zetaaxis-signature-hoodie",
  name: "ZetaAxis Signature Hoodie",
  price: 620,
  image: "/hero/hoodie.jpg",
  sizes: ["S", "M", "L"],
  colors: [
    { name: "Black", hex: "#000" },
    { name: "White", hex: "#fff" },
  ],
  stockStatus: "in_stock" as const,
};

describe("ProductPurchasePanel", () => {
  it("requires size and colour before adding to cart", async () => {
    renderWithProviders(<ProductPurchasePanel product={product} />);

    await userEvent.click(screen.getByRole("button", { name: "Add to Cart" }));

    expect(screen.getByText("Please choose a size")).toBeInTheDocument();
    expect(screen.getByText("Please choose a colour")).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("zetaaxis.cart.v1") ?? "[]")).toHaveLength(0);

    await userEvent.click(screen.getByRole("radio", { name: "L" }));
    await userEvent.click(screen.getByRole("radio", { name: "Black" }));

    expect(screen.queryByText("Please choose a size")).not.toBeInTheDocument();
    expect(screen.queryByText("Please choose a colour")).not.toBeInTheDocument();
  });

  it("adds the selected variant and quantity", async () => {
    renderWithProviders(<ProductPurchasePanel product={product} />);

    await userEvent.click(screen.getByRole("radio", { name: "M" }));
    await userEvent.click(screen.getByRole("radio", { name: "White" }));
    await userEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
    await userEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
    await userEvent.click(screen.getByRole("button", { name: "Add to Cart" }));

    expect(screen.getByText("Added to cart")).toBeInTheDocument();
    await waitFor(() => {
      const stored = JSON.parse(
        window.localStorage.getItem("zetaaxis.cart.v1") ?? "[]",
      ) as Array<{ size: string; color: string; qty: number }>;
      expect(stored[0]).toMatchObject({ size: "M", color: "White", qty: 3 });
    });
  });

  it("clamps quantity between one and twenty", async () => {
    renderWithProviders(<ProductPurchasePanel product={product} />);

    expect(screen.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
    for (let index = 0; index < 25; index += 1) {
      await userEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
    }

    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
  });

  it("preselects a single variant", async () => {
    renderWithProviders(
      <ProductPurchasePanel
        product={{ ...product, sizes: ["One Size"], colors: [] }}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Add to Cart" }));
    expect(screen.getByText("Added to cart")).toBeInTheDocument();
  });

  it("disables purchases for out-of-stock products", () => {
    renderWithProviders(
      <ProductPurchasePanel product={{ ...product, stockStatus: "out" }} />,
    );

    expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
    expect(screen.getByText(/currently out of stock/)).toBeInTheDocument();
  });

  it("shows a low-stock warning", () => {
    renderWithProviders(
      <ProductPurchasePanel product={{ ...product, stockStatus: "low" }} />,
    );

    expect(screen.getByText(/Low stock/)).toBeInTheDocument();
  });
});
