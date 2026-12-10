import { render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryStrip } from "@/components/home/CategoryStrip";
import { ChannelBanners } from "@/components/home/ChannelBanners";
import { JourneyBand } from "@/components/home/JourneyBand";
import { TrendingSection } from "@/components/home/TrendingSection";
import { categories, products } from "@/lib/data/catalog-data";
import { renderWithProviders } from "./test-utils";

describe("CategoryStrip", () => {
  it("renders the first four categories plus service shortcuts", () => {
    render(<CategoryStrip categories={categories} />);

    const section = screen.getByRole("region", { name: "Shop by category" });
    expect(within(section).getAllByRole("link")).toHaveLength(6);

    for (const category of categories.slice(0, 4)) {
      expect(
        within(section).getByRole("link", { name: new RegExp(`^${category.name}`) }),
      ).toHaveAttribute("href", `/store?category=${category.slug}`);
    }

    expect(within(section).getByRole("link", { name: /Custom Design/ })).toHaveAttribute(
      "href",
      "/services/custom-order",
    );
    expect(within(section).getByRole("link", { name: /Services/ })).toHaveAttribute(
      "href",
      "/services",
    );
  });
});

describe("ChannelBanners", () => {
  it("renders the three channels and their calls to action", () => {
    render(<ChannelBanners />);

    expect(screen.getByRole("heading", { name: "Explore the platform" })).toBeInTheDocument();
    for (const [title, cta, href] of [
      ["Our Store", "Shop ZetaAxis", "/store"],
      ["Partner Shops", "Explore Shops", "/shops"],
      ["Our Services", "View Services", "/services"],
    ] as const) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: new RegExp(cta) })).toHaveAttribute(
        "href",
        href,
      );
    }
  });
});

describe("TrendingSection", () => {
  it("renders at most six products and a view-all link", () => {
    renderWithProviders(<TrendingSection products={products} />);

    expect(screen.getByRole("heading", { name: "Trending Now" })).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(6);
    expect(screen.getByRole("link", { name: /View All/ })).toHaveAttribute(
      "href",
      "/store",
    );
  });

  it("renders nothing without products", () => {
    renderWithProviders(<TrendingSection products={[]} />);
    expect(
      screen.queryByRole("heading", { name: "Trending Now" }),
    ).not.toBeInTheDocument();
  });
});

describe("JourneyBand", () => {
  it("renders the four-step journey and both actions", () => {
    render(<JourneyBand />);

    expect(
      screen.getByRole("heading", { name: "From your idea to your doorstep" }),
    ).toBeInTheDocument();
    for (const step of ["Design", "Manufacture", "Quality check", "Deliver"]) {
      expect(screen.getByRole("heading", { name: step })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Shop ready-made" })).toHaveAttribute(
      "href",
      "/store",
    );
    expect(
      screen.getByRole("link", { name: /Request a custom order/ }),
    ).toHaveAttribute("href", "/services/custom-order");
  });
});

describe("layout primitives", () => {
  it("renders breadcrumbs with linked parents and a current page", async () => {
    const { Breadcrumbs } = await import("@/components/layout/Breadcrumbs");
    render(
      <Breadcrumbs items={[{ label: "Our Store", href: "/store" }, { label: "Product" }]} />,
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Our Store" })).toHaveAttribute(
      "href",
      "/store",
    );
    expect(screen.getByText("Product")).toHaveAttribute("aria-current", "page");
  });

  it("renders prose pages and sections", async () => {
    const { ProsePage, ProseSection } = await import("@/components/layout/ProsePage");
    render(
      <ProsePage
        eyebrow="Help"
        title="Shipping"
        description="Delivery details"
        breadcrumb="Shipping"
      >
        <ProseSection title="Egypt">
          <p>We deliver across Egypt.</p>
        </ProseSection>
      </ProsePage>,
    );

    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByText("Help")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Shipping" })).toBeInTheDocument();
    expect(screen.getByText("Delivery details")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Egypt" })).toBeInTheDocument();
    expect(screen.getByText("We deliver across Egypt.")).toBeInTheDocument();
  });

  it("renders the footer contact details and navigation columns", async () => {
    const { SiteFooter } = await import("@/components/layout/SiteFooter");
    render(
      <SiteFooter
        settings={{
          supportPhone: "+20 100 000 0000",
          supportWhatsapp: "+20 100 000 0000",
          supportEmail: "hello@zetaaxis.example",
          freeShippingThreshold: 1500,
        }}
      />,
    );

    expect(screen.getByRole("link", { name: "+20 100 000 0000" })).toHaveAttribute(
      "href",
      "tel:+201000000000",
    );
    expect(screen.getByRole("link", { name: "WhatsApp support" })).toHaveAttribute(
      "href",
      "https://wa.me/201000000000",
    );
    expect(screen.getByRole("link", { name: "hello@zetaaxis.example" })).toHaveAttribute(
      "href",
      "mailto:hello@zetaaxis.example",
    );
    expect(screen.getByRole("link", { name: "ZetaAxis on Instagram" })).toHaveAttribute(
      "href",
      "https://instagram.com",
    );
    expect(screen.getByRole("navigation", { name: "Shop" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Track an order" })).toHaveAttribute(
      "href",
      "/track",
    );
    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument();
  });

  it("updates the copyright year after hydration", async () => {
    const { CopyrightYear } = await import("@/components/layout/CopyrightYear");
    render(<CopyrightYear fallback={1999} />);

    await waitFor(() =>
      expect(screen.getByText(String(new Date().getFullYear()))).toBeInTheDocument(),
    );
    expect(screen.queryByText("1999")).not.toBeInTheDocument();
  });
});
