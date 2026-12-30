import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { pathname } = vi.hoisted(() => ({ pathname: { current: "/dashboard" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/app/dashboard/actions", () => ({
  logoutAction: vi.fn(),
}));

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { renderWithProviders } from "./test-utils";
import { regularUser, superAdmin } from "./dashboard-fixtures";

beforeEach(() => {
  pathname.current = "/dashboard";
});

describe("DashboardShell", () => {
  it("renders permission-filtered navigation and account controls for SuperAdmin", () => {
    pathname.current = "/dashboard/users";
    renderWithProviders(
      <DashboardShell user={superAdmin}>
        <p>Page content</p>
      </DashboardShell>,
    );

    const nav = screen.getByRole("navigation", { name: "Dashboard" });
    for (const label of [
      "Overview",
      "Account Requests",
      "Users & Roles",
      "Orders",
      "Service Requests",
      "Profile & Security",
    ]) {
      expect(within(nav).getByText(label)).toBeInTheDocument();
    }
    expect(within(nav).getByRole("link", { name: /Users & Roles/i })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByText("Page content")).toBeInTheDocument();
    expect(screen.getAllByText("SuperAdmin").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /visit storefront/i })[0]).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("hides admin modules from standard users", () => {
    renderWithProviders(
      <DashboardShell user={regularUser}>
        <p>User page</p>
      </DashboardShell>,
    );

    const nav = screen.getByRole("navigation", { name: "Dashboard" });
    expect(within(nav).queryByText("Account Requests")).not.toBeInTheDocument();
    expect(within(nav).queryByText("Users & Roles")).not.toBeInTheDocument();
    expect(within(nav).getByText("Orders")).toBeInTheDocument();
    expect(within(nav).getByText("Service Requests")).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: /Overview/i })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("opens and closes the mobile navigation drawer", () => {
    renderWithProviders(
      <DashboardShell user={superAdmin}>
        <p>Mobile page</p>
      </DashboardShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(screen.getByRole("button", { name: "Close navigation overlay" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close navigation overlay" }));
    expect(screen.queryByRole("button", { name: "Close navigation overlay" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Close navigation" })[0]);
    expect(screen.queryByRole("button", { name: "Close navigation overlay" })).not.toBeInTheDocument();
  });

  it("closes the drawer when navigating from it", () => {
    renderWithProviders(
      <DashboardShell user={superAdmin}>
        <p>Mobile page</p>
      </DashboardShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    const mobileNav = screen.getAllByRole("link", { name: /Orders/i }).at(-1);
    expect(mobileNav).toBeTruthy();
    fireEvent.click(mobileNav as HTMLElement);
    expect(screen.queryByRole("button", { name: "Close navigation overlay" })).not.toBeInTheDocument();
  });
});
