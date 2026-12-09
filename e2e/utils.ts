import { expect, type Locator, type Page } from "@playwright/test";

export async function expectImageLoaded(locator: Locator) {
  await expect
    .poll(
      () =>
        locator.evaluate(
          (element) =>
            element instanceof HTMLImageElement &&
            element.complete &&
            element.naturalWidth > 0,
        ),
      { timeout: 10_000 },
    )
    .toBe(true);
}

export async function expectNoHorizontalOverflow(page: Page, label = "page") {
  const overflow = await page.evaluate(() => ({
    document:
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));

  expect(overflow.document, `document overflow on ${label}`).toBeLessThanOrEqual(0);
  expect(overflow.body, `body overflow on ${label}`).toBeLessThanOrEqual(0);
}

export async function boundingBox(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Expected element to have a bounding box");
  return box;
}
