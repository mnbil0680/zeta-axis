import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ServiceCard } from "@/components/services/ServiceCard";
import { StoreHero } from "@/components/catalog/StoreHero";
import type { Service } from "@/lib/data/types";

const service: Service = {
  id: "printing",
  slug: "printing",
  name: "Screen & DTG Printing",
  summary: "Bring your artwork to fabric with crisp, durable prints.",
  description: "Printing",
  startingPrice: 150,
  leadTimeDays: 4,
  features: ["Screen printing from 24 pieces"],
  isActive: true,
};

describe("ServiceCard", () => {
  it("renders the service, price, lead time, and links", () => {
    render(<ServiceCard service={service} />);

    expect(
      screen.getByRole("heading", { name: "Screen & DTG Printing" }),
    ).toBeInTheDocument();
    expect(screen.getByText(service.summary)).toBeInTheDocument();
    expect(screen.getByText("From EGP 150")).toBeInTheDocument();
    expect(screen.getByText("4 days")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Screen & DTG Printing/ })[0]).toHaveAttribute(
      "href",
      "/services/printing",
    );
    expect(screen.getByRole("link", { name: /Explore service/ })).toHaveAttribute(
      "href",
      "/services/printing",
    );
  });

  it("omits optional price and lead-time pills", () => {
    render(
      <ServiceCard
        service={{ ...service, startingPrice: undefined, leadTimeDays: undefined }}
      />,
    );

    expect(screen.queryByText(/From EGP/)).not.toBeInTheDocument();
    expect(screen.queryByText(/days/)).not.toBeInTheDocument();
  });
});

describe("StoreHero", () => {
  it("renders the title, verified mark, breadcrumb, and trust points", () => {
    render(<StoreHero />);

    expect(
      screen.getByRole("heading", { level: 1, name: /ZetaAxis Official Store/ }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Verified")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    for (const title of [
      "Official products",
      "Premium quality",
      "Fast delivery",
      "Original designs",
    ]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
  });
});
