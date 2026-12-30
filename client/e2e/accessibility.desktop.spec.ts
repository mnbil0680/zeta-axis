import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  ["/", "home"],
  ["/store", "store"],
  ["/products/zetaaxis-signature-hoodie", "product"],
  ["/services", "services"],
  ["/services/printing", "service detail"],
  ["/cart", "cart"],
  ["/checkout", "checkout"],
  ["/track", "tracking lookup"],
  ["/shipping", "shipping"],
  ["/contact", "contact"],
  ["/marketplace", "marketplace"],
] as const;

for (const [path, label] of pages) {
  test(`has no serious or critical axe violations on ${label}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const serious = results.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    );

    expect(
      serious.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        nodes: violation.nodes.map((node) => node.target.join(" ")),
      })),
      `axe violations on ${path}`,
    ).toEqual([]);
  });
}
