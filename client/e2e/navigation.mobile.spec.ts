import { expect, test } from "@playwright/test";

test.describe("mobile navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("opens and closes the menu with focus and scroll lock", async ({
    page,
  }) => {
    const hamburger = page.getByRole("button", { name: "Open menu" });
    await expect(hamburger).toBeVisible();
    await hamburger.click();

    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Close menu" }),
    ).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("hidden");

    await page.keyboard.press("Escape");

    await expect(dialog).toBeHidden();
    await expect(hamburger).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("");
  });

  test("navigates through the marketplace accordion", async ({ page }) => {
    await page.getByRole("button", { name: "Open menu" }).click();

    const dialog = page.getByRole("dialog", { name: "Site menu" });
    const market = dialog.getByRole("button", { name: "Marketplace" });
    await market.click();
    await expect(market).toHaveAttribute("aria-expanded", "true");

    const link = dialog.getByRole("link", { name: /Best Sellers/ });
    await expect(link).toBeVisible();
    await link.click();

    await expect(page).toHaveURL(/\/marketplace#best-sellers$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Everything you need, all in one place.",
      }),
    ).toBeVisible();
    await expect(page.locator("#best-sellers")).toBeVisible();
    await expect(dialog).toBeHidden();
  });

  test("submits the mobile search", async ({ page }) => {
    const toggle = page.locator('button[aria-controls="nav-mobile-search"]');
    await toggle.click();

    const panel = page.locator("#nav-mobile-search");
    await expect(panel).toBeVisible();

    const input = panel.getByRole("searchbox");
    await expect(input).toBeFocused();
    await input.fill("cap");
    await input.press("Enter");

    await expect(page).toHaveURL(/\/search\?q=cap$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Results for “cap”" }),
    ).toBeVisible();
    await expect(panel).toBeHidden();
  });

  test("navigates from the drawer links", async ({ page }) => {
    await page.getByRole("button", { name: "Open menu" }).click();

    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await dialog.getByRole("link", { name: "Wishlist" }).click();

    await expect(page).toHaveURL(/\/favorites$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(dialog).toBeHidden();
  });
});
