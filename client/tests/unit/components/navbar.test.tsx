import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Navbar } from "@/components/layout/navbar/Navbar";
import { renderWithProviders } from "./test-utils";

const { push, pathname } = vi.hoisted(() => ({
  push: vi.fn(),
  pathname: { current: "/" },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
  useRouter: () => ({ push }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  pathname.current = "/";
});

describe("Navbar", () => {
  it("renders brand, main navigation, and account actions", () => {
    renderWithProviders(<Navbar />);

    expect(screen.getByRole("link", { name: "ZetaAxis home" })).toHaveAttribute(
      "href",
      "/",
    );
    const nav = screen.getByRole("navigation", { name: "Main" });
    for (const name of [
      "Home",
      "Marketplace",
      "Design Studio",
      "Services",
      "Our Store",
      "Shops",
    ]) {
      expect(within(nav).getByRole(name === "Marketplace" ? "button" : "link", { name })).toBeInTheDocument();
    }
    expect(within(nav).getByRole("link", { name: "Home" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Wishlist" })).toHaveAttribute(
      "href",
      "/favorites",
    );
    expect(screen.getByRole("link", { name: /Shopping cart/ })).toHaveAttribute(
      "href",
      "/cart",
    );
    expect(screen.getByRole("link", { name: "Your account" })).toHaveAttribute(
      "href",
      "/dashboard",
    );
  });

  it("marks the current section active", () => {
    pathname.current = "/services/printing";
    renderWithProviders(<Navbar />);

    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Services" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("link", { name: "Our Store" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("opens and closes the marketplace dropdown", async () => {
    renderWithProviders(<Navbar />);
    const trigger = screen.getByRole("button", { name: "Marketplace" });

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Browse marketplace")).toBeVisible();
    expect(screen.getByRole("link", { name: /New Arrivals/ })).toBeVisible();

    await userEvent.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("submits the inline search through the router", async () => {
    renderWithProviders(<Navbar />);
    const form = document.querySelector("form.nav-search-inline") as HTMLFormElement;

    const input = within(form).getByRole("searchbox");
    await userEvent.type(input, " hoodie ");
    await userEvent.keyboard("{Enter}");

    expect(push).toHaveBeenCalledWith("/search?q=hoodie");
  });

  it("opens the compact search popover and closes it with Escape", async () => {
    renderWithProviders(<Navbar />);
    const toggle = document.querySelector(
      'button[aria-controls="nav-search-popover"]',
    ) as HTMLButtonElement;
    const popover = document.getElementById("nav-search-popover");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(popover).toBeVisible();
    expect(within(popover as HTMLElement).getByRole("searchbox")).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("opens the mobile site menu and closes it from the close button", async () => {
    renderWithProviders(<Navbar />);
    const hamburger = screen.getByRole("button", { name: "Open menu" });

    await userEvent.click(hamburger);
    const dialog = screen.getByRole("dialog", { name: "Site menu" });
    expect(dialog).toBeVisible();
    expect(dialog).toHaveAttribute("aria-hidden", "false");
    await waitFor(() =>
      expect(within(dialog).getByRole("button", { name: "Close menu" })).toHaveFocus(),
    );

    await userEvent.click(within(dialog).getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(dialog).toHaveAttribute("aria-hidden", "true"));
    await waitFor(() => expect(hamburger).toHaveFocus());
  });
});
