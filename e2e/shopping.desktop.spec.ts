import { expect, test } from "@playwright/test";

test("filters the store and completes a guest order end to end", async ({ page }) => {
  test.slow();

  await page.goto("/store?category=apparel&sort=price-asc");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("ZetaAxis Official Store");
  await expect(page.getByText("ZetaAxis Signature Hoodie", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Studio Logo Cap", { exact: true })).toHaveCount(0);

  const hoodieCard = page
    .getByRole("article")
    .filter({ hasText: "ZetaAxis Signature Hoodie" });
  await hoodieCard.getByRole("button", { name: "Add to Cart" }).click();

  await page.goto("/cart");
  await expect(page.getByText("ZetaAxis Signature Hoodie", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("EGP 620").first()).toBeVisible();

  await page.goto("/checkout");
  await page.getByLabel("Full name").fill("Playwright Shopper");
  await page.getByLabel("Mobile number").fill("01000000000");
  await page.getByLabel("City / area").fill("New Cairo");
  await page.getByLabel("Street address").fill("12 Test Street, Building 4");

  // The checkout form enforces a short review window before accepting an order.
  await page.waitForTimeout(3200);
  await page.getByRole("button", { name: "Place order" }).click();

  await page.waitForURL(/\/order\/confirmation\//, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: /Thank you/ })).toBeVisible();

  const orderId = decodeURIComponent(
    page.url().split("/").pop()?.split("?")[0] ?? "",
  );
  expect(orderId).toMatch(/^ZA-[A-Z0-9]+$/);

  await page.goto("/track");
  await page.getByLabel("Order ID").fill(orderId);
  await page.getByLabel("Mobile number").fill("01000000000");
  await page.getByRole("button", { name: "Track my order" }).click();

  await page.waitForURL(new RegExp(`/track/${orderId}`), { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: /From your idea to your doorstep/ })).toBeVisible();
  await expect(page.getByText(orderId, { exact: false }).first()).toBeVisible();
});
