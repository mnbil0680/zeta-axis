import { expect, test } from "@playwright/test";
import { expectImageLoaded } from "./utils";

test("loads the three product previews", async ({ page }) => {
  await page.goto("/");

  const images = page.locator(".hero-preview-img");
  await expect(images).toHaveCount(3);

  for (const image of await images.all()) {
    await expectImageLoaded(image);
  }

  for (const label of ["Hoodie", "T-Shirt", "Cap"]) {
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  }
});
