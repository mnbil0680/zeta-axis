import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EtaCard } from "@/components/tracking/EtaCard";
import { JourneyTrack } from "@/components/tracking/JourneyTrack";
import { LiveMapCard } from "@/components/tracking/LiveMapCard";
import { OrderSummaryCard } from "@/components/tracking/OrderSummaryCard";
import { StatusTimeline } from "@/components/tracking/StatusTimeline";
import { SupportTiles } from "@/components/tracking/SupportTiles";
import type { TrackedOrder } from "@/lib/data/orders";
import type { SiteSettings } from "@/lib/data/types";
import { buildTimeline } from "@/lib/domain/status";

const settings: SiteSettings = {
  supportPhone: "+20 100 000 0000",
  supportWhatsapp: "+20 100 000 0000",
  supportEmail: "hello@zetaaxis.example",
  freeShippingThreshold: 1500,
};

function order(overrides: Partial<TrackedOrder> = {}): TrackedOrder {
  return {
    orderId: "ZA-7K2M9Q4T",
    submissionId: "submission-1",
    createdAt: "2026-01-01T10:00:00.000Z",
    orderType: "custom",
    customer: { name: "Demo Customer", phone: "+201000000000" },
    address: {
      governorate: "Cairo",
      city: "New Cairo",
      line: "12 Example Street",
    },
    paymentMethod: "cod",
    lines: [
      {
        productId: "zx-hoodie-001",
        slug: "zetaaxis-signature-hoodie",
        name: "ZetaAxis Signature Hoodie",
        unitPrice: 620,
        qty: 1,
        size: "L",
        color: "Black",
        lineTotal: 620,
      },
    ],
    subtotal: 620,
    shipping: 0,
    total: 620,
    itemsSummary: "1× ZetaAxis Signature Hoodie (L, Black)",
    etaDate: new Date(Date.now() + 2 * 86_400_000).toISOString(),
    status: "quality_check",
    timestamps: {
      design_approved: "2026-01-01T10:00:00.000Z",
      in_production: "2026-01-02T10:00:00.000Z",
      quality_check: "2026-01-03T10:00:00.000Z",
    },
    ...overrides,
  };
}

const steps = buildTimeline("custom", "quality_check", order().timestamps);

describe("StatusTimeline", () => {
  it("renders step states, timestamps, and the current marker", () => {
    render(<StatusTimeline steps={steps} />);

    expect(screen.getByText("Design Approved")).toBeInTheDocument();
    expect(screen.getByText("In Production")).toBeInTheDocument();
    expect(screen.getByText("Quality Check")).toBeInTheDocument();
    expect(screen.getByText("Now")).toBeInTheDocument();
    expect(document.querySelector('[aria-current="step"]')).toHaveTextContent("3");
    expect(screen.getByText("Out for Delivery")).toBeInTheDocument();
  });
});

describe("JourneyTrack", () => {
  it("renders the horizontal journey labels", () => {
    render(<JourneyTrack steps={steps} />);

    const journey = screen.getByLabelText("Order journey");
    expect(journey).toHaveTextContent("Design Approved");
    expect(journey).toHaveTextContent("Delivered");
    expect(journey.querySelector('[aria-current="step"]')).toHaveTextContent("3");
  });
});

describe("EtaCard", () => {
  it("shows the estimated date and days remaining", () => {
    render(<EtaCard etaDate={new Date(Date.now() + 2 * 86_400_000).toISOString()} status="quality_check" />);

    expect(screen.getByText("Estimated delivery")).toBeInTheDocument();
    expect(screen.getByText("2 days left")).toBeInTheDocument();
    expect(screen.getByText("Arriving at your home")).toBeInTheDocument();
  });

  it("shows today and delivered states", () => {
    const { rerender } = render(
      <EtaCard etaDate={new Date().toISOString()} status="quality_check" />,
    );
    expect(screen.getByText("Arriving today")).toBeInTheDocument();

    rerender(<EtaCard etaDate={new Date().toISOString()} status="delivered" />);
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(screen.getByText("Delivered to your address")).toBeInTheDocument();
  });
});

describe("LiveMapCard", () => {
  it("shows the city and live status, changing when delivered", () => {
    const { rerender } = render(<LiveMapCard city="New Cairo" status="quality_check" />);

    expect(screen.getByLabelText("Delivery route preview")).toBeInTheDocument();
    expect(screen.getByText("New Cairo, Egypt")).toBeInTheDocument();
    expect(screen.getByText("On the way")).toBeInTheDocument();

    rerender(<LiveMapCard city="New Cairo" status="delivered" />);
    expect(screen.getByText("Delivered")).toBeInTheDocument();
  });
});

describe("OrderSummaryCard", () => {
  it("shows items, masked contact details, totals, and free shipping", () => {
    render(<OrderSummaryCard order={order()} />);

    expect(screen.getByText("Order #ZA-7K2M9Q4T")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ZetaAxis Signature Hoodie" })).toHaveAttribute(
      "href",
      "/products/zetaaxis-signature-hoodie",
    );
    expect(screen.getByText("Qty 1 · L, Black")).toBeInTheDocument();
    expect(screen.getByText("Demo Customer · •••• 0000")).toBeInTheDocument();
    expect(screen.getByText("12 Example Street, New Cairo, Cairo")).toBeInTheDocument();
    expect(screen.getByText("Free")).toBeInTheDocument();
    expect(screen.getAllByText("EGP 620").length).toBeGreaterThan(0);
  });

  it("shows a shipping fee when charged", () => {
    render(<OrderSummaryCard order={order({ shipping: 45, total: 665 })} />);
    expect(screen.getByText("EGP 45")).toBeInTheDocument();
    expect(screen.getByText("EGP 665")).toBeInTheDocument();
  });
});

describe("SupportTiles", () => {
  it("renders order, product, WhatsApp, and email actions", () => {
    render(<SupportTiles order={order()} settings={settings} />);

    expect(screen.getByRole("link", { name: /Order details/ })).toHaveAttribute(
      "href",
      "#order-summary-heading",
    );
    expect(screen.getByRole("link", { name: /Product preview/ })).toHaveAttribute(
      "href",
      "/products/zetaaxis-signature-hoodie",
    );

    const whatsapp = screen.getByRole("link", { name: /Contact support/ });
    expect(whatsapp).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/201000000000"),
    );
    expect(whatsapp).toHaveAttribute("target", "_blank");
    expect(whatsapp).toHaveAttribute("rel", "noreferrer");

    expect(screen.getByRole("link", { name: /Request a change/ })).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:hello@zetaaxis.example"),
    );
  });

  it("omits the product tile when there are no lines", () => {
    render(<SupportTiles order={order({ lines: [] })} settings={settings} />);

    expect(screen.queryByRole("link", { name: /Product preview/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });
});
