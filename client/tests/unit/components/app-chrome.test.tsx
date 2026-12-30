import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { pathname } = vi.hoisted(() => ({ pathname: { current: "/" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
  useRouter: () => ({ push: vi.fn() }),
}));

import { AppChrome, isChromelessRoute } from "@/components/layout/AppChrome";
import { renderWithProviders } from "./test-utils";
import { siteSettings } from "./dashboard-fixtures";

beforeEach(() => {
  pathname.current = "/";
});

describe("AppChrome", () => {
  it("detects chromeless auth and dashboard routes", () => {
    expect(isChromelessRoute("/")).toBe(false);
    expect(isChromelessRoute("/store")).toBe(false);
    expect(isChromelessRoute("/login")).toBe(true);
    expect(isChromelessRoute("/dashboard")).toBe(true);
    expect(isChromelessRoute("/dashboard/orders")).toBe(true);
    expect(isChromelessRoute("/request-account")).toBe(true);
    expect(isChromelessRoute("/dashboardx")).toBe(false);
  });

  it("renders storefront navigation and footer on public pages", () => {
    renderWithProviders(
      <AppChrome settings={siteSettings}>
        <main>Store content</main>
      </AppChrome>,
    );

    expect(screen.getByRole("link", { name: "ZetaAxis home" })).toBeInTheDocument();
    expect(screen.getByText("Store content")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("renders only children on dashboard and auth routes", () => {
    pathname.current = "/dashboard/orders";
    renderWithProviders(
      <AppChrome settings={siteSettings}>
        <main>Dashboard content</main>
      </AppChrome>,
    );

    expect(screen.getByText("Dashboard content")).toBeInTheDocument();
    expect(screen.queryByRole("contentinfo")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Main" })).not.toBeInTheDocument();
  });
});
