import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow } from "./utils";

test.describe("mobile store", () => {
  test("collapses filters, reveals them on tap, and applies a filter", async ({ page }) => {
    await page.goto("/store");

    const filters = page.locator('aside[aria-label="Product filters"] details');
    const summary = filters.locator("summary");

    await expect(summary).toBeVisible();
    await expect(filters).not.toHaveAttribute("open", "");
    await expect(summary.getByText("Show", { exact: true })).toBeVisible();

    await summary.click();
    await expect(filters).toHaveAttribute("open", "");
    await expect(summary.getByText("Hide", { exact: true })).toBeVisible();

    await filters.getByLabel("Maximum price").fill("400");
    await filters.getByRole("button", { name: "Apply Filters" }).click();

    await expect(page).toHaveURL(/max=400/);
    await expect(
      page.getByText("ZetaAxis Signature Hoodie", { exact: true }),
    ).toHaveCount(0);
    await expect(page.getByText("Manifesto Mug", { exact: true })).toBeVisible();
  });

  test("keeps the two-up grid usable and adds a card to the cart", async ({ page }) => {
    await page.goto("/store");
    await expectNoHorizontalOverflow(page, "mobile store");

    const grid = page.locator('section[aria-label="Products"] div.grid').first();
    const columns = await grid.evaluate((element) => {
      return getComputedStyle(element).gridTemplateColumns.split(" ").filter(Boolean).length;
    });
    expect(columns).toBe(2);

    const card = page.getByRole("article").filter({ hasText: "ZetaAxis Signature Hoodie" });
    await card.scrollIntoViewIfNeeded();
    await card.getByRole("button", { name: "Add to Cart" }).click();

    await expect(
      page.getByRole("status").filter({ hasText: "Added to cart" }),
    ).toContainText("Added to cart");
    await expect(
      page.getByRole("link", { name: "Shopping cart, 1 item" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Shopping cart, 1 item" }).click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByText("ZetaAxis Signature Hoodie", { exact: true }).first()).toBeVisible();
    await expectNoHorizontalOverflow(page, "mobile cart");
  });
});
