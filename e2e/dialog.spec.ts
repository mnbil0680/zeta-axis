import { expect, test, type Page } from "@playwright/test";

const dialogName = "From idea to doorstep in four steps";

async function openHowItWorks(page: Page) {
  const trigger = page.getByRole("button", { name: "How It Works" });
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: dialogName });
  await expect(dialog).toBeVisible();

  return { trigger, dialog };
}

test.describe("how it works dialog", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("opens with its content and closes from the close button", async ({
    page,
  }) => {
    const { trigger, dialog } = await openHowItWorks(page);

    await expect(
      dialog.getByRole("heading", { level: 2, name: dialogName }),
    ).toBeVisible();
    await expect(dialog.getByText(/Studio walkthrough/)).toBeVisible();
    await expect(dialog.getByRole("listitem")).toHaveCount(4);

    await dialog.getByRole("button", { name: "Close dialog" }).click();

    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("closes with Escape and restores focus", async ({ page }) => {
    const { trigger, dialog } = await openHowItWorks(page);

    await page.keyboard.press("Escape");

    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("closes from the backdrop and restores focus", async ({ page }) => {
    const { trigger, dialog } = await openHowItWorks(page);

    await page.mouse.click(4, 4);

    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
