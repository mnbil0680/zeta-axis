import { expect, test } from "@playwright/test";

test.describe("order tracking", () => {
  test("validates lookup fields and rejects mismatched details", async ({ page }) => {
    await page.goto("/track");

    await expect(
      page.getByRole("heading", { level: 1, name: "Where is my order?" }),
    ).toBeVisible();
    await expect(page.getByText("ZA-7K2M9Q4T")).toBeVisible();
    await expect(page.getByText("01000000000")).toBeVisible();

    await page.getByLabel("Order ID").fill("ABC");
    await page.getByLabel("Mobile number").fill("01000000000");
    await page.getByRole("button", { name: "Track my order" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Enter a valid order ID" }),
    ).toContainText("Enter a valid order ID");

    await page.getByLabel("Order ID").fill("ZA-7K2M9Q4T");
    await page.getByLabel("Mobile number").fill("01111111111");
    await page.getByRole("button", { name: "Track my order" }).click();
    await expect(
      page.getByRole("alert").filter({
        hasText: "We could not find an order with those details.",
      }),
    ).toContainText("We could not find an order with those details.");
    await expect(page).toHaveURL(/\/track$/);
  });

  test("finds the demo order and renders its live journey", async ({ page }) => {
    await page.goto("/track");
    await page.getByLabel("Order ID").fill("ZA-7K2M9Q4T");
    await page.getByLabel("Mobile number").fill("01000000000");
    await page.getByRole("button", { name: "Track my order" }).click();

    await expect(page).toHaveURL(/\/track\/ZA-7K2M9Q4T\?t=/);
    await expect(
      page.getByRole("heading", { level: 1, name: /Your Creation's Journey/ }),
    ).toBeVisible();
    await expect(page.getByText("Quality Check", { exact: true }).first()).toBeVisible();

    const summary = page.getByRole("region", { name: "Order Summary" });
    await expect(summary.getByText("Order #ZA-7K2M9Q4T")).toBeVisible();
    await expect(summary.getByText("Demo Customer", { exact: false })).toBeVisible();
    await expect(summary.getByText("ZetaAxis Signature Hoodie", { exact: true })).toBeVisible();
    await expect(summary.getByText("Qty 1 · L, Black")).toBeVisible();
    await expect(summary.getByText("EGP 665")).toBeVisible();
    await expect(summary.getByText("Cairo", { exact: false })).toBeVisible();

    const progress = page.getByRole("region", { name: "Order Progress" });
    await expect(progress.getByRole("heading", { name: "Order Progress" })).toBeVisible();
    await expect(progress.getByText("Now", { exact: true })).toBeVisible();
    await expect(progress.getByText(/Quality Check/)).toBeVisible();
    await expect(progress.getByText("Out for Delivery")).toBeVisible();
    await expect(progress.getByText("Delivered", { exact: true })).toBeVisible();

    await expect(page.getByRole("heading", { name: "Estimated delivery" })).toBeVisible();
    await expect(page.getByText("Arriving at your home")).toBeVisible();
    await expect(page.getByRole("region", { name: "Delivery route preview" })).toBeVisible();
    await expect(page.getByText("Live tracking")).toBeVisible();
    await expect(page.getByText("New Cairo, Egypt")).toBeVisible();

    await expect(page.getByRole("link", { name: /Order details/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Product preview/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Contact support/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Request a change/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Track another order" })).toHaveAttribute(
      "href",
      "/track",
    );
  });

  test("hides tracking details without a valid signed token", async ({ page }) => {
    await page.goto("/track/ZA-7K2M9Q4T");
    await expect(
      page.getByRole("heading", { name: "This page has left the studio" }),
    ).toBeVisible();
  });
});
