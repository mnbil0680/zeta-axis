import { expect, test } from "@playwright/test";
import { boundingBox, expectNoHorizontalOverflow } from "./utils";

test.use({ reducedMotion: "reduce" });

const widths = [320, 375, 768, 1024, 1280, 1440, 1672, 1920];

test("keeps the layout inside the viewport at every breakpoint", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForFunction(
      (expectedWidth) => window.innerWidth === expectedWidth,
      width,
    );

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Start Designing with AI" }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page, `${width}px`);

    const preview = page.getByText("Hoodie", { exact: true });
    if (width >= 1280) {
      await expect(preview).toBeVisible();
    } else {
      await expect(preview).toBeHidden();
    }

    const hamburger = page.getByRole("button", { name: "Open menu" });
    const mainNav = page.getByRole("navigation", { name: "Main" });

    if (width < 1024) {
      await expect(hamburger).toBeVisible();
      await expect(mainNav).toBeHidden();
    } else {
      await expect(hamburger).toBeHidden();
      await expect(mainNav).toBeVisible();
    }
  }
});

test("reflows the hero at mobile, tablet, and desktop widths", async ({
  page,
}) => {
  await page.goto("/");

  const content = page.getByRole("heading", { level: 1 });
  const model = page.locator("img.hero-model");
  const card = page.locator(".hero-card").first();
  const trust = page.getByText("Custom & Ready Products", { exact: true });
  const preview = page.getByText("Hoodie", { exact: true });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForFunction(() => window.innerWidth === 375);

  const [mobileContent, mobileModel, mobileCard, mobileTrust] =
    await Promise.all([
      boundingBox(content),
      boundingBox(model),
      boundingBox(card),
      boundingBox(trust),
    ]);

  expect(mobileContent.y).toBeLessThan(mobileModel.y);
  expect(mobileModel.y).toBeLessThan(mobileCard.y);
  expect(mobileCard.y).toBeLessThan(mobileTrust.y);
  await expect(preview).toBeHidden();

  await page.setViewportSize({ width: 768, height: 900 });
  await page.waitForFunction(() => window.innerWidth === 768);

  const [tabletContent, tabletModel] = await Promise.all([
    boundingBox(content),
    boundingBox(model),
  ]);
  expect(tabletContent.x).toBeLessThan(tabletModel.x);
  await expect(preview).toBeHidden();

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForFunction(() => window.innerWidth === 1440);

  const [desktopModel, desktopCard, desktopPreview] = await Promise.all([
    boundingBox(model),
    boundingBox(card),
    boundingBox(preview),
  ]);
  expect(desktopModel.x).toBeLessThan(desktopCard.x);
  expect(desktopCard.x).toBeLessThan(desktopPreview.x);
  await expect(preview).toBeVisible();
});
