import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CategoryTabs } from "@/components/catalog/CategoryTabs";
import { FilterPanel } from "@/components/catalog/FilterPanel";
import { Pagination } from "@/components/catalog/Pagination";
import { SortSelect } from "@/components/catalog/SortSelect";
import { categories } from "@/lib/data/catalog-data";
import type { FilterFacets, ProductFilters } from "@/lib/domain/filters";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

function filters(overrides: Partial<ProductFilters> = {}): ProductFilters {
  return {
    sizes: [],
    colors: [],
    designTypes: [],
    sort: "featured",
    page: 1,
    perPage: 12,
    ...overrides,
  };
}

function facets(overrides: Partial<FilterFacets> = {}): FilterFacets {
  return {
    categories: { apparel: 6, accessories: 3, drinkware: 3 },
    colors: { Black: 8, White: 5, Blue: 2 },
    sizes: { S: 3, M: 3, L: 3 },
    designTypes: { originals: 2, limited: 1, community: 1, basic: 3 },
    priceMin: 150,
    priceMax: 900,
    ...overrides,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("FilterPanel", () => {
  it("renders a GET form with current filters and facet counts", () => {
    const { container } = render(
      <FilterPanel
        filters={filters({
          category: "apparel",
          sizes: ["L"],
          colors: ["Black"],
          designTypes: ["originals"],
          min: 100,
          max: 800,
          sort: "price-asc",
        })}
        facets={facets()}
        categories={categories}
      />,
    );

    const form = container.querySelector("form");
    expect(form).toHaveAttribute("method", "get");
    expect(form).toHaveAttribute("action", "/store");
    expect(screen.getByRole("radio", { name: /All products/ })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: /Apparel/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "L" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Black/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "ZetaAxis Originals" })).toBeChecked();
    expect(screen.getByLabelText("Minimum price")).toHaveValue(100);
    expect(screen.getByLabelText("Maximum price")).toHaveValue(800);
    expect(screen.getByDisplayValue("price-asc")).toHaveAttribute("type", "hidden");
    expect(screen.getByRole("button", { name: "Apply Filters" })).toHaveAttribute(
      "type",
      "submit",
    );
    expect(screen.getByRole("link", { name: "Clear All" })).toHaveAttribute(
      "href",
      "/store",
    );
    expect(screen.getByText("Products range from EGP 150 to EGP 900.")).toBeInTheDocument();
  });

  it("collapses on mobile and expands when the summary is activated", async () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as typeof window.matchMedia;

    render(
      <FilterPanel filters={filters()} facets={facets()} categories={categories} />,
    );

    const details = screen.getByText("Filters").closest("details");
    expect(details).not.toHaveAttribute("open");
    await userEvent.click(screen.getByText("Filters"));
    expect(details).toHaveAttribute("open");
  });

  it("opens automatically on desktop", async () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as typeof window.matchMedia;

    render(
      <FilterPanel filters={filters()} facets={facets()} categories={categories} />,
    );

    await waitFor(() =>
      expect(screen.getByText("Filters").closest("details")).toHaveAttribute("open"),
    );
  });
});

describe("Pagination", () => {
  it("hides itself for a single page", () => {
    const { container } = render(
      <Pagination filters={filters()} page={1} pageCount={1} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders page links, current state, and disabled edges", () => {
    render(
      <Pagination
        filters={filters({ category: "apparel", sort: "price-asc" })}
        page={1}
        pageCount={3}
      />,
    );

    expect(screen.getByRole("link", { name: "Previous page" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("link", { name: "Page 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute(
      "href",
      "/store?category=apparel&sort=price-asc&page=2",
    );
    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "aria-disabled",
      "false",
    );
  });

  it("adds ellipses for large page counts", () => {
    const { container } = render(
      <Pagination filters={filters()} page={5} pageCount={10} />,
    );

    expect(screen.getByRole("link", { name: "Page 1" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Page 5" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Page 10" })).toBeInTheDocument();
    expect(container.textContent).toContain("…");
  });
});

describe("SortSelect", () => {
  it("pushes the selected sort and resets to page one", async () => {
    render(<SortSelect filters={filters({ category: "apparel", page: 3 })} />);

    await userEvent.selectOptions(
      screen.getByRole("combobox"),
      "Price: low to high",
    );

    expect(push).toHaveBeenCalledWith("/store?category=apparel&sort=price-asc");
  });
});

describe("CategoryTabs", () => {
  it("marks the active category and preserves filters in links", () => {
    render(
      <CategoryTabs
        categories={categories}
        filters={filters({ category: "apparel", sort: "newest" })}
        facets={facets()}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Product categories" });
    expect(within(nav).getByRole("link", { name: /Apparel/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("link", { name: /All Products/ })).toHaveAttribute(
      "href",
      "/store?sort=newest",
    );
    expect(within(nav).getByRole("link", { name: /All Products/ })).toHaveTextContent(
      "(12)",
    );
  });
});
