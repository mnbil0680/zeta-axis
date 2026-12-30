import { expect, test } from "@playwright/test";

const routes = [
  "/design-studio",
  "/marketplace",
  "/services",
  "/store",
  "/shops",
  "/cart",
  "/favorites",
  "/profile",
  "/search",
];

test("renders the route shells", async ({ page }) => {
  test.slow();

  for (const path of routes) {
    const response = await page.goto(path);
    expect(response?.status(), `status for ${path}`).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1 }),
      `heading for ${path}`,
    ).toBeVisible();
  }
});
