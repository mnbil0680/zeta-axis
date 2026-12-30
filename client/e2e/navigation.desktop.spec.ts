import { expect, test } from "@playwright/test";

test.describe("desktop navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("shows the main links and marks home as current", async ({ page }) => {
    const nav = page.getByRole("navigation", { name: "Main" });

    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(
      nav.getByRole("button", { name: "Marketplace" }),
    ).toBeVisible();

    for (const name of ["Design Studio", "Services", "Our Store", "Shops"]) {
      await expect(nav.getByRole("link", { name })).toBeVisible();
    }
  });

  test("opens the marketplace menu with the keyboard and navigates", async ({
    page,
  }) => {
    const nav = page.getByRole("navigation", { name: "Main" });
    const trigger = nav.getByRole("button", { name: "Marketplace" });

    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Browse marketplace")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();

    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("link", { name: /New Arrivals/ }).click();

    await expect(page).toHaveURL(/\/marketplace#new-arrivals$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Everything you need, all in one place.",
      }),
    ).toBeVisible();
    await expect(page.locator("#new-arrivals")).toBeVisible();
  });

  test("submits the inline search", async ({ page }) => {
    const form = page.locator("form.nav-search-inline");
    await expect(form).toBeVisible();

    const input = form.getByRole("searchbox");
    await input.fill("hoodie");
    await input.press("Enter");

    await expect(page).toHaveURL(/\/search\?q=hoodie$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Results for “hoodie”" }),
    ).toBeVisible();
  });

  test("opens the compact search popover and restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    const toggle = page.locator('button[aria-controls="nav-search-popover"]');
    const popover = page.locator("#nav-search-popover");

    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(popover).toBeVisible();
    await expect(popover.getByRole("searchbox")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(popover).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("routes the account and store links", async ({ page }) => {
    const nav = page.getByRole("navigation", { name: "Main" });
    const header = page.locator("header");

    await expect(nav.getByRole("link", { name: "Design Studio" })).toHaveAttribute(
      "href",
      "/design-studio",
    );
    await expect(nav.getByRole("link", { name: "Our Store" })).toHaveAttribute(
      "href",
      "/store",
    );
    await expect(
      header.getByRole("link", { name: "Wishlist" }),
    ).toHaveAttribute("href", "/favorites");
    await expect(
      header.getByRole("link", { name: /Shopping cart/ }),
    ).toHaveAttribute("href", "/cart");
    await expect(
      header.getByRole("link", { name: "Your account" }),
    ).toHaveAttribute("href", "/dashboard");
  });
});
