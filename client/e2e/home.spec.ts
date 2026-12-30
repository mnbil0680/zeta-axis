import { expect, test } from "@playwright/test";
import { expectImageLoaded } from "./utils";

const headingText = "Your Idea. Designed. Made Real.";
const description =
  "Create custom products with AI, shop unique designs from our store and partner shops, or bring your own idea to life with our manufacturing services.";
const eyebrowWords = ["Design", "Customize", "Manufacture", "Deliver"];
const trustLabels = [
  "Custom & Ready Products",
  "Verified Shops",
  "Production to Delivery",
  "Secure Payment",
];

test.describe("home hero", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: headingText }),
    ).toBeVisible();
  });

  test("shows the core copy, actions, and trust signals", async ({ page }) => {
    const eyebrow = page
      .locator('section[aria-labelledby="hero-heading"] p')
      .first();

    for (const word of eyebrowWords) {
      await expect(eyebrow).toContainText(word);
    }

    await expect(page.getByText(description, { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Start Designing with AI" }),
    ).toHaveAttribute("href", "/design-studio");
    await expect(
      page.getByRole("link", { name: "Shop Now" }),
    ).toHaveAttribute("href", "/marketplace");
    await expect(
      page.getByRole("button", { name: "How It Works" }),
    ).toHaveAttribute("aria-haspopup", "dialog");

    for (const label of trustLabels) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
  });

  test("loads the hero model image", async ({ page }) => {
    const model = page.locator("img.hero-model");
    await expect(model).toBeVisible();
    await expectImageLoaded(model);
  });

  test("navigates to the design studio from the primary CTA", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Start Designing with AI" }).click();

    await expect(page).toHaveURL(/\/design-studio$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Bring your ideas to life.",
      }),
    ).toBeVisible();
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("keeps the hero visible without animations", async ({ page }) => {
    await page.goto("/");

    const animations = await page
      .locator(".hero-model, .hero-card, .hero-preview, .hero-rise")
      .evaluateAll((elements) =>
        elements.map((element) => getComputedStyle(element).animationName),
      );

    expect(animations.length).toBeGreaterThan(0);
    for (const animationName of animations) {
      expect(animationName).toBe("none");
    }

    await expect(page.locator("img.hero-model")).toBeVisible();
    await expect(page.locator(".hero-card").first()).toHaveCSS("opacity", "1");
  });
});

test.describe("light-only theme", () => {
  test.use({ colorScheme: "dark" });

  test("renders the light theme under a dark OS preference", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveCSS("color-scheme", "light");

    const bodyBackground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(bodyBackground).toBe("rgb(254, 254, 254)");
  });
});
