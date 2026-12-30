import { expect, test } from "@playwright/test";
import { boundingBox, expectNoHorizontalOverflow } from "./utils";

test.use({ reducedMotion: "reduce" });

const widths = [320, 375, 768, 1024, 1280, 1440, 1920];

test("keeps the store inside the viewport and reflows its grid and filters", async ({
  page,
}) => {
  await page.goto("/store");
  await expect(
    page.getByRole("heading", { level: 1, name: /ZetaAxis Official Store/ }),
  ).toBeVisible();

  const filters = page.locator('aside[aria-label="Product filters"] details');
  const grid = page.locator('section[aria-label="Products"] div.grid').first();

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.reload();
    await page.waitForFunction(
      (expectedWidth) => window.innerWidth === expectedWidth,
      width,
    );
    await expect(
      page.getByRole("heading", { level: 1, name: /ZetaAxis Official Store/ }),
    ).toBeVisible();

    await expectNoHorizontalOverflow(page, `store ${width}px`);
    await expect(page.getByRole("navigation", { name: "Product categories" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "All Products" })).toBeVisible();

    const columns = await grid.evaluate((element) => {
      const value = getComputedStyle(element).gridTemplateColumns;
      return value.split(" ").filter(Boolean).length;
    });
    const expectedColumns = width >= 1280 ? 5 : width >= 1024 ? 4 : width >= 768 ? 3 : 2;
    expect(columns, `product columns at ${width}px`).toBe(expectedColumns);

    await expect
      .poll(() => filters.evaluate((element) => (element as HTMLDetailsElement).open))
      .toBe(width >= 1024);

    if (width < 1024) {
      await filters.locator("summary").click();
      await expect
        .poll(() => filters.evaluate((element) => (element as HTMLDetailsElement).open))
        .toBe(true);
    }
  }
});

test("stacks product detail on mobile and splits it on desktop", async ({ page }) => {
  await page.goto("/products/zetaaxis-signature-hoodie");

  const gallery = page.getByRole("img", { name: /ZetaAxis Signature Hoodie/ }).first();
  const heading = page.getByRole("heading", {
    level: 1,
    name: "ZetaAxis Signature Hoodie",
  });

  await page.setViewportSize({ width: 375, height: 900 });
  await page.waitForFunction(() => window.innerWidth === 375);
  await expectNoHorizontalOverflow(page, "product mobile");

  const [mobileGallery, mobileHeading] = await Promise.all([
    boundingBox(gallery),
    boundingBox(heading),
  ]);
  expect(mobileGallery.y).toBeLessThan(mobileHeading.y);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForFunction(() => window.innerWidth === 1440);
  await expectNoHorizontalOverflow(page, "product desktop");

  const [desktopGallery, desktopHeading] = await Promise.all([
    boundingBox(gallery),
    boundingBox(heading),
  ]);
  expect(desktopGallery.x).toBeLessThan(desktopHeading.x);
  expect(Math.abs(desktopGallery.y - desktopHeading.y)).toBeLessThan(120);
});

test("reflows cart and checkout into a single column on mobile", async ({ page }) => {
  await page.goto("/store");
  const card = page.getByRole("article").filter({ hasText: "ZetaAxis Signature Hoodie" });
  await card.getByRole("button", { name: "Add to Cart" }).click();

  await page.goto("/cart");
  await page.setViewportSize({ width: 375, height: 900 });
  await page.waitForFunction(() => window.innerWidth === 375);
  await expectNoHorizontalOverflow(page, "cart mobile");

  const items = page.getByRole("region", { name: "Cart items" });
  const summary = page.getByRole("heading", { name: "Order summary" });
  const [mobileItems, mobileSummary] = await Promise.all([
    boundingBox(items),
    boundingBox(summary),
  ]);
  expect(mobileItems.y).toBeLessThan(mobileSummary.y);

  await page.goto("/checkout");
  await page.setViewportSize({ width: 375, height: 900 });
  await expectNoHorizontalOverflow(page, "checkout mobile");
  const review = page.getByRole("heading", { name: "Order review" });
  const delivery = page.getByRole("heading", { name: "Delivery details" });
  const [mobileReview, mobileDelivery] = await Promise.all([
    boundingBox(review),
    boundingBox(delivery),
  ]);
  expect(mobileDelivery.y).toBeLessThan(mobileReview.y);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForFunction(() => window.innerWidth === 1440);
  await expectNoHorizontalOverflow(page, "checkout desktop");
  const [desktopReview, desktopDelivery] = await Promise.all([
    boundingBox(review),
    boundingBox(delivery),
  ]);
  expect(desktopDelivery.x).toBeLessThan(desktopReview.x);
});
