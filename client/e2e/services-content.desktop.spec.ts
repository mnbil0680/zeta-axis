import { expect, test } from "@playwright/test";

test.describe("services", () => {
  test("lists every service and routes to its detail page", async ({ page }) => {
    await page.goto("/services");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Services that turn ideas into products",
      }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Screen & DTG Printing" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Embroidery & Stitching" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Custom Product Manufacturing" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Design & Artwork Support" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Bulk & Corporate Orders" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Start a custom order" })).toHaveAttribute(
      "href",
      "/services/custom-order",
    );

    await page
      .getByRole("link", { name: /Screen & DTG Printing/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/services\/printing$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Screen & DTG Printing" }),
    ).toBeVisible();
  });

  test("submits a service request and shows the reference", async ({ page }) => {
    test.slow();
    await page.goto("/services/printing");

    await expect(page.getByText("From EGP 150")).toBeVisible();
    await expect(page.getByText("About 4 days")).toBeVisible();
    await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "What happens next" })).toBeVisible();
    await expect(page.getByText("Screen printing from 24 pieces")).toBeVisible();

    await page.getByLabel(/Your name/).fill("Playwright Customer");
    await page.getByLabel(/Mobile number/).fill("01000000000");
    await page.getByLabel(/Email/).fill("playwright@example.com");
    await page.getByLabel(/Quantity/).fill("50");
    await page
      .getByLabel(/Tell us about your project/)
      .fill("Fifty heavyweight tees with a two colour front print. Needed in three weeks.");

    await page.waitForTimeout(3200);
    await page.getByRole("button", { name: "Submit request" }).click();

    await expect(page.getByRole("heading", { name: "Request received" })).toBeVisible();
    await expect(page.getByText(/REQ-[0-9A-HJKMNP-TV-Z]{6}/)).toBeVisible();
    await expect(
      page.locator("strong", { hasText: "Screen & DTG Printing" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Browse other services" })).toHaveAttribute(
      "href",
      "/services",
    );
    await expect(page.getByRole("link", { name: "Continue shopping" })).toHaveAttribute(
      "href",
      "/store",
    );
  });

  test("shows field errors for an invalid service request", async ({ page }) => {
    await page.goto("/services/custom-order");

    await expect(
      page.getByRole("heading", { level: 1, name: "Custom Product Manufacturing" }),
    ).toBeVisible();
    await page.getByLabel(/Your name/).fill("A");
    await page.getByLabel(/Mobile number/).fill("123");
    await page.getByLabel(/Tell us about your project/).fill("Too short");
    await page.getByRole("button", { name: "Submit request" }).click();

    await expect(
      page.getByRole("alert").filter({
        hasText: "Please check the highlighted fields",
      }),
    ).toContainText("Please check the highlighted fields");
    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(page.getByText("Enter a valid Egyptian mobile number")).toBeVisible();
    await expect(
      page.getByText("Tell us a little more (at least 10 characters)"),
    ).toBeVisible();
    await expect(page.getByText(/Too small: expected number/)).toHaveCount(0);
  });
});

test.describe("content and discovery", () => {
  test("renders public content pages with their headings and titles", async ({ page }) => {
    const pages = [
      ["/how-it-works", "From your idea to your doorstep", "How it works"],
      ["/shipping", "Shipping across Egypt", "Shipping & delivery"],
      ["/returns", "Returns & exchanges", "Returns"],
      ["/contact", "Talk to us", "Contact"],
      ["/privacy", "Privacy policy", "Privacy policy"],
      ["/terms", "Terms of service", "Terms of service"],
      ["/design-studio", "Bring your ideas to life.", "Design Studio · Zeta Axis"],
      ["/marketplace", "Everything you need, all in one place.", "Marketplace · Zeta Axis"],
      ["/shops", "Meet the makers.", "Shops · Zeta Axis"],
      ["/favorites", "Saved for later.", "Favorites · Zeta Axis"],
      ["/profile", "Your account.", "Profile · Zeta Axis"],
    ] as const;

    for (const [path, heading, title] of pages) {
      const response = await page.goto(path);
      expect(response?.status(), `status for ${path}`).toBe(200);
      await expect(
        page.getByRole("heading", { level: 1, name: heading }),
        `heading for ${path}`,
      ).toBeVisible();
      await expect(page).toHaveTitle(new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }
  });

  test("searches products and handles an empty query", async ({ page }) => {
    await page.goto("/search?q=hoodie");

    await expect(
      page.getByRole("heading", { level: 1, name: "Results for “hoodie”" }),
    ).toBeVisible();
    await expect(page.getByText(/2 products found/)).toBeVisible();
    await expect(
      page.getByText("ZetaAxis Signature Hoodie", { exact: true }).first(),
    ).toBeVisible();
    await expect(page.getByText("Cairo Nights Hoodie", { exact: true }).first()).toBeVisible();

    await page.goto("/search");
    await expect(
      page.getByRole("heading", { level: 1, name: "Search ZetaAxis." }),
    ).toBeVisible();
    for (const term of ["hoodie", "tee", "cap", "mug", "tote", "limited"]) {
      await expect(page.getByRole("link", { name: term, exact: true })).toHaveAttribute(
        "href",
        `/search?q=${term}`,
      );
    }

    await page.goto("/search?q=zzzz-not-found");
    await expect(
      page.getByRole("heading", { name: "No products found for “zzzz-not-found”" }),
    ).toBeVisible();
  });

  test("publishes robots and sitemap metadata", async ({ page, request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain("Disallow: /order/");
    expect(robotsText).toContain("Disallow: /checkout");
    expect(robotsText).toContain("Sitemap: http://localhost:3000/sitemap.xml");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain("/products/zetaaxis-signature-hoodie");
    expect(sitemapText).toContain("/services/printing");
    expect(sitemapText).toContain("/shipping");

    await page.goto("/does-not-exist");
    await expect(
      page.getByRole("heading", { name: "This page has left the studio" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
