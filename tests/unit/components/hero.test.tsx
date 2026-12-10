import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroSection } from "@/components/home/hero/HeroSection";

describe("HeroSection", () => {
  it("renders the hero copy, actions, feature cards, previews, and trust signals", () => {
    render(<HeroSection />);

    const section = screen.getByRole("region", { name: /Your Idea. Designed. Made Real./ });
    expect(section).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: /Your Idea. Designed. Made Real./ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Create custom products with AI/, { exact: false }),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /Start Designing with AI/ })).toHaveAttribute(
      "href",
      "/design-studio",
    );
    expect(screen.getByRole("link", { name: "Shop Now" })).toHaveAttribute(
      "href",
      "/marketplace",
    );
    expect(screen.getByRole("button", { name: "How It Works" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );

    for (const title of ["AI Design", "Manufacturing", "Delivery"]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
    for (const label of [
      "Custom & Ready Products",
      "Verified Shops",
      "Production to Delivery",
      "Secure Payment",
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    for (const label of ["Hoodie", "T-Shirt", "Cap"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(
      screen.getByAltText("Model wearing an oversized black ZetaAxis hoodie"),
    ).toBeInTheDocument();
    expect(screen.getByAltText("Black oversized ZetaAxis hoodie")).toBeInTheDocument();
  });

  it("opens and closes the how-it-works dialog", () => {
    render(<HeroSection />);
    const trigger = screen.getByRole("button", { name: "How It Works" });
    const dialog = document.querySelector("dialog") as HTMLDialogElement;

    expect(dialog).not.toHaveAttribute("open");
    fireEvent.click(trigger);
    expect(dialog).toHaveAttribute("open");

    fireEvent.click(dialog);
    expect(dialog).not.toHaveAttribute("open");
  });
});
