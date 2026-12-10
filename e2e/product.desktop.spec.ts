import { expect, test } from "@playwright/test";

test.describe("product detail", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/products/zetaaxis-signature-hoodie");
    await expect(
      page.getByRole("heading", { level: 1, name: "ZetaAxis Signature Hoodie" }),
    ).toBeVisible();
  });

  test("renders product metadata, pricing, badges, and structured data", async ({
    page,
  }) => {
    await expect(page).toHaveTitle(/ZetaAxis Signature Hoodie/);
    await expect(page.getByText("Heavyweight cotton · Oversized fit").first()).toBeVisible();
    await expect(page.getByText("620", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("EGP 750")).toBeVisible();
    await expect(page.getByText("ZetaAxis Official")).toBeVisible();
    await expect(page.getByText("ZetaAxis Originals", { exact: true })).toBeVisible();
    await expect(page.getByText("In stock", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Rated 4.9 out of 5 from 128 reviews")).toBeVisible();

    const breadcrumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(breadcrumbs.getByRole("link", { name: "Our Store" })).toHaveAttribute(
      "href",
      "/store",
    );
    await expect(breadcrumbs.getByRole("link", { name: "Apparel" })).toHaveAttribute(
      "href",
      "/store?category=apparel",
    );
    await expect(breadcrumbs.getByText("ZetaAxis Signature Hoodie")).toHaveAttribute(
      "aria-current",
      "page",
    );

    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    const data = JSON.parse(jsonLd ?? "{}");
    expect(data).toMatchObject({
      "@type": "Product",
      name: "ZetaAxis Signature Hoodie",
      brand: { name: "ZetaAxis Official" },
      offers: {
        priceCurrency: "EGP",
        price: 620,
        availability: "https://schema.org/InStock",
      },
    });
  });

  test("validates options, adds the selected variant, and updates the cart", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Add to Cart" }).first().click();

    await expect(page.getByText("Please choose a size")).toBeVisible();
    await expect(page.getByText("Please choose a colour")).toBeVisible();

    await page.getByRole("radio", { name: "L", exact: true }).check({ force: true });
    await page.getByRole("radio", { name: "Black", exact: true }).check({ force: true });
    await page.getByRole("button", { name: "Increase quantity" }).click();
    await expect(page.getByRole("button", { name: "Decrease quantity" })).toBeEnabled();

    await page.getByRole("button", { name: "Add to Cart" }).first().click();

    const toast = page.getByRole("status");
    await expect(toast).toContainText("Added to cart");
    await expect(toast).toContainText("ZetaAxis Signature Hoodie · L · Black");
    await expect(
      page.getByRole("link", { name: "Shopping cart, 2 items" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Shopping cart, 2 items" }).click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByText("ZetaAxis Signature Hoodie", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Size L · Black")).toBeVisible();
    await expect(page.getByText("EGP 1,240").first()).toBeVisible();
    await expect(page.getByText("Spend EGP 260 more for free delivery.")).toBeVisible();
  });

  test("shows product accordions, delivery promises, and related products", async ({
    page,
  }) => {
    for (const text of [
      "Delivery across Egypt — from EGP 45",
      "Quality checked before shipping",
      "Easy returns within 14 days",
      "Official ZetaAxis product",
    ]) {
      await expect(page.getByText(text)).toBeVisible();
    }

    await page.locator("summary").filter({ hasText: "Care" }).click();
    await expect(page.getByText(/Machine wash cold, inside out/)).toBeVisible();

    await expect(page.getByRole("heading", { name: "You may also like" })).toBeVisible();
    await expect(
      page.locator('section[aria-labelledby="related-heading"]').getByRole("article"),
    ).toHaveCount(4);
    await expect(
      page.getByRole("link", { name: "Request a custom order" }),
    ).toHaveAttribute("href", "/services/custom-order");
  });

  test("disables purchase for an out-of-stock product", async ({ page }) => {
    await page.goto("/products/originals-sticker-pack");

    await expect(
      page.getByRole("heading", { level: 1, name: "Originals Sticker Pack" }),
    ).toBeVisible();
    await expect(page.getByText("Out of stock", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Out of stock" })).toBeDisabled();
    await expect(
      page.getByText(/This product is currently out of stock/),
    ).toBeVisible();
  });
});
