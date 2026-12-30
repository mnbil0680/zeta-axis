import { expect, test } from "@playwright/test";

test.describe("store catalogue", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/store");
    await expect(
      page.getByRole("heading", { level: 1, name: /ZetaAxis Official Store/ }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "All Products" })).toBeVisible();
  });

  test("filters by category from the category tabs", async ({ page }) => {
    const tabs = page.getByRole("navigation", { name: "Product categories" });

    await expect(tabs.getByRole("link", { name: /^All Products/ })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await tabs.getByRole("link", { name: /^Apparel/ }).click();

    await expect(page).toHaveURL(/\/store\?category=apparel$/);
    await expect(
      tabs.getByRole("link", { name: /^Apparel/ }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      page.getByText("ZetaAxis Signature Hoodie", { exact: true }).first(),
    ).toBeVisible();
    await expect(page.getByText("Studio Logo Cap", { exact: true })).toHaveCount(0);

    await tabs.getByRole("link", { name: /^All Products/ }).click();
    await expect(page).toHaveURL(/\/store$/);
    await expect(page.getByText("Studio Logo Cap", { exact: true })).toBeVisible();
  });

  test("applies price and design filters and clears them", async ({ page }) => {
    const filters = page.locator('aside[aria-label="Product filters"]');
    const details = filters.locator("details");

    await expect(details).toHaveJSProperty("open", true);

    await filters.getByLabel("Minimum price").fill("300");
    await filters.getByLabel("Maximum price").fill("600");
    await filters.getByRole("checkbox", { name: "Originals" }).check();
    await filters.getByRole("button", { name: "Apply Filters" }).click();

    await expect(page).toHaveURL(/min=300/);
    await expect(page).toHaveURL(/max=600/);
    await expect(page).toHaveURL(/design=originals/);
    await expect(page.getByText("Hydra Steel Bottle", { exact: true })).toBeVisible();
    await expect(page.getByText("Originals Sticker Pack", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Cairo Nights Hoodie", { exact: true })).toHaveCount(0);

    await filters.getByRole("link", { name: "Clear All" }).click();
    await expect(page).toHaveURL(/\/store$/);
    await expect(page.getByText("All Products", { exact: true }).first()).toBeVisible();
  });

  test("sorts products and moves between result pages", async ({ page }) => {
    const sort = page.getByRole("combobox");
    const products = page.getByRole("article");

    await sort.selectOption("price-asc");
    await expect(page).toHaveURL(/sort=price-asc$/);
    await expect(products.first()).toContainText("Originals Sticker Pack");

    await sort.selectOption("price-desc");
    await expect(page).toHaveURL(/sort=price-desc$/);
    await expect(products.first()).toContainText("Cairo Nights Hoodie");

    await page.getByRole("link", { name: "Page 2" }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText(/page 2 of 2/)).toBeVisible();
    await expect(products).toHaveCount(6);
    await expect(page.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    await page.getByRole("link", { name: "Previous page" }).click();
    await expect(page).toHaveURL(/sort=price-desc$/);
    await expect(page.getByText(/page 1 of 2/)).toBeVisible();
  });

  test("links the originals promo to the design filter", async ({ page }) => {
    const promo = page.getByRole("link", { name: /ZetaAxis Originals/ });

    await expect(promo).toHaveAttribute("href", "/store?design=originals");
    await promo.click();
    await expect(page).toHaveURL(/design=originals$/);
  });
});
