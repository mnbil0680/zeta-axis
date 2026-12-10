import { expect, test } from "@playwright/test";

async function addHoodieFromStore(page: import("@playwright/test").Page) {
  await page.goto("/store");
  const card = page.getByRole("article").filter({ hasText: "ZetaAxis Signature Hoodie" });
  await card.getByRole("button", { name: "Add to Cart" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Added to cart" }),
  ).toContainText("Added to cart");
}

test.describe("cart", () => {
  test("shows the empty state and links back to the store", async ({ page }) => {
    await page.goto("/cart");

    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    await page.getByRole("link", { name: "Start shopping" }).click();
    await expect(page).toHaveURL(/\/store$/);
  });

  test("updates quantities, shipping progress, and clears the cart", async ({ page }) => {
    await addHoodieFromStore(page);
    await page.goto("/cart");

    const item = page.getByRole("region", { name: "Cart items" });
    await expect(item.getByText("ZetaAxis Signature Hoodie", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Spend EGP 880 more for free delivery.")).toBeVisible();
    await expect(page.getByText("EGP 620").first()).toBeVisible();

    await page.getByRole("button", { name: /Increase quantity of ZetaAxis Signature Hoodie/ }).click();
    await expect(page.getByText("EGP 1,240").first()).toBeVisible();
    await expect(page.getByText("Spend EGP 260 more for free delivery.")).toBeVisible();

    await page.getByRole("button", { name: /Increase quantity of ZetaAxis Signature Hoodie/ }).click();
    await expect(page.getByText("EGP 1,860").first()).toBeVisible();
    await expect(page.getByText("You qualify for free delivery.")).toBeVisible();
    await expect(page.getByText("EGP 1,860").last()).toBeVisible();

    await page.getByRole("button", { name: "Remove" }).click();
    await expect(page.getByText("Removed from cart")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();

    await page.goto("/store");
    const card = page.getByRole("article").filter({ hasText: "ZetaAxis Signature Hoodie" });
    await card.getByRole("button", { name: "Add to Cart" }).click();
    await page.goto("/cart");
    await page.getByRole("button", { name: "Clear cart" }).click();
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
  });
});

test.describe("checkout", () => {
  test("blocks checkout with an empty cart", async ({ page }) => {
    await page.goto("/checkout");

    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Browse the store" })).toHaveAttribute(
      "href",
      "/store",
    );
  });

  test("recalculates delivery by governorate and waives shipping over the threshold", async ({
    page,
  }) => {
    await addHoodieFromStore(page);
    await page.goto("/checkout");

    await expect(page.getByRole("heading", { name: "Order review" })).toBeVisible();
    await expect(page.getByText("EGP 665").first()).toBeVisible();
    await expect(page.getByText("Delivery to Cairo in 1–2 days.")).toBeVisible();

    await page.getByLabel("Governorate").selectOption("Alexandria");
    await expect(page.getByText("EGP 680").first()).toBeVisible();
    await expect(page.getByText("Delivery to Alexandria in 2–3 days.")).toBeVisible();

    await page.goto("/cart");
    await page.getByRole("button", { name: /Increase quantity of ZetaAxis Signature Hoodie/ }).click();
    await page.getByRole("button", { name: /Increase quantity of ZetaAxis Signature Hoodie/ }).click();
    await page.goto("/checkout");

    await expect(page.getByText("Free", { exact: true })).toBeVisible();
    await expect(page.getByText("EGP 1,860").first()).toBeVisible();
    await expect(page.getByText(/Delivery to Cairo in 1–2 days/)).toBeVisible();
  });

  test("shows server-side validation errors without navigating away", async ({ page }) => {
    await addHoodieFromStore(page);
    await page.goto("/checkout");

    await page.getByLabel(/Full name/).fill("Playwright Shopper");
    await page.getByLabel(/Mobile number/).fill("123");
    await page.getByLabel(/City \/ area/).fill("New Cairo");
    await page.getByLabel(/Street address/).fill("12 Test Street, Building 4");
    await page.getByRole("button", { name: "Place order" }).click();

    await expect(
      page.getByRole("alert").filter({
        hasText: "Please check the highlighted fields and try again.",
      }),
    ).toContainText("Please check the highlighted fields and try again.");
    await expect(page.getByText("Enter a valid Egyptian mobile number")).toBeVisible();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.getByLabel(/Full name/)).toBeVisible();
  });
});
