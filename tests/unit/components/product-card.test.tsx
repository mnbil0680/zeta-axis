import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Product } from "@/lib/data/types";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { renderWithProviders } from "./test-utils";

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "zx-hoodie-001",
    slug: "zetaaxis-signature-hoodie",
    name: "ZetaAxis Signature Hoodie",
    subtitle: "Heavyweight cotton",
    description: "Hoodie",
    categoryId: "apparel",
    shopId: "zetaaxis",
    shopName: "ZetaAxis Official",
    designType: "originals",
    price: 620,
    compareAtPrice: 750,
    sizes: ["S", "M"],
    colors: [{ name: "Black", hex: "#000" }],
    images: ["/hero/hoodie.jpg"],
    stockStatus: "in_stock",
    isCustomizable: true,
    isFeatured: true,
    isActive: true,
    tags: ["hoodie"],
    createdAt: "2026-01-01",
    rating: 4.9,
    ratingCount: 128,
    ...overrides,
  };
}

describe("ProductCard", () => {
  it("renders product links, image alt text, price, and wishlist link", () => {
    renderWithProviders(<ProductCard product={product()} showRating />);

    expect(
      screen.getByRole("heading", { name: "ZetaAxis Signature Hoodie" }),
    ).toBeInTheDocument();
    expect(screen.getByAltText("ZetaAxis Signature Hoodie, Heavyweight cotton")).toBeInTheDocument();
    expect(screen.getByText("620")).toBeInTheDocument();
    expect(screen.getByText("EGP 750")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Add ZetaAxis Signature Hoodie to wishlist" }),
    ).toHaveAttribute("href", "/favorites");
    expect(screen.getByLabelText("Rated 4.9 out of 5 from 128 reviews")).toBeInTheDocument();
  });

  it("shows limited, low-stock, and out-of-stock states", () => {
    const first = renderWithProviders(
      <ProductCard product={product({ designType: "limited", stockStatus: "low" })} />,
    );
    expect(screen.getByText("Limited")).toBeInTheDocument();
    expect(screen.getByText("Low stock")).toBeInTheDocument();
    first.unmount();

    renderWithProviders(<ProductCard product={product({ stockStatus: "out" })} />);
    expect(screen.getAllByText("Out of stock").length).toBeGreaterThan(0);
  });

  it("hides subtitle and rating in compact mode", () => {
    renderWithProviders(<ProductCard product={product()} compact showRating />);

    expect(screen.queryByText("Heavyweight cotton")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Rated/)).not.toBeInTheDocument();
  });

  it("shows a shop badge when requested", () => {
    renderWithProviders(<ProductCard product={product()} showShop />);
    expect(screen.getByText("ZetaAxis Official")).toBeInTheDocument();
  });
});

describe("ProductGrid", () => {
  it("renders an empty state when there are no products", () => {
    render(<ProductGrid products={[]} emptyTitle="No matches" emptyDescription="Try again" />);

    expect(screen.getByRole("heading", { name: "No matches" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse all products" })).toHaveAttribute(
      "href",
      "/store",
    );
  });

  it("renders every product and applies the requested column layout", () => {
    const { container } = renderWithProviders(
      <ProductGrid
        products={[product(), product({ id: "second", name: "Second", slug: "second" })]}
        columns={5}
      />,
    );

    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(container.firstChild).toHaveClass("xl:grid-cols-5");
  });
});
