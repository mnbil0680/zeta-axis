import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

const SUPERADMIN_EMAIL = "superadminanas@zetaaxis.com";
const SUPERADMIN_PASSWORD = "superadminanas@123456";

function uniqueEmail(prefix: string): string {
  return `${prefix}-${randomUUID().slice(0, 8)}@zetaaxis.com`;
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole("button", { name: /Sign in to dashboard/i }).click();
}

async function signOut(page: Page) {
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
}

test.describe("auth and role dashboards", () => {
  test("requests access, approves with a one-time password, and forces a first-login password change", async ({
    page,
  }) => {
    const email = uniqueEmail("supplier");
    const fullName = "Mona Supplier";
    const newPassword = "NewStrongPass123";

    await page.goto("/request-account");
    await expect(
      page.getByRole("heading", { name: "Request an account" }),
    ).toBeVisible();
    await page.getByLabel("Full name").fill(fullName);
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Mobile number").fill("01000000000");
    await page.getByLabel("Organization (optional)").fill("Mona Prints");
    await page.getByLabel("Account type").selectOption("Supplier");
    await page
      .getByLabel("Why do you need this account?")
      .fill("I supply custom blanks for the production team.");
    await page.getByRole("button", { name: "Submit account request" }).click();

    await expect(
      page.getByRole("heading", { name: "Request received" }),
    ).toBeVisible();
    await expect(page.getByText(/^req_[0-9a-f]{12}$/)).toBeVisible();

    await signIn(page, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", { name: "Welcome back, SuperAdmin" }),
    ).toBeVisible();

    await page.goto("/dashboard/account-requests");
    await expect(
      page.getByRole("heading", { name: "Account requests" }),
    ).toBeVisible();
    const requestCard = page.locator("li").filter({ hasText: email });
    await expect(requestCard).toBeVisible();
    await requestCard
      .getByRole("button", { name: /Approve & create account/i })
      .click();

    await expect(page.getByText("Account created")).toBeVisible();
    await expect(
      page.getByText(/^Za-[0-9a-f]{10}-A1!$/),
    ).toBeVisible();
    const temporaryPassword = (
      await page.getByText(/^Za-[0-9a-f]{10}-A1!$/).innerText()
    ).trim();
    expect(temporaryPassword).toMatch(/^Za-[0-9a-f]{10}-A1!$/);

    await page.goto("/dashboard/orders");
    await expect(
      page.getByRole("heading", { name: "Orders", exact: true }),
    ).toBeVisible();
    await page.goto("/dashboard/service-requests");
    await expect(
      page.getByRole("heading", { name: "Service requests", exact: true }),
    ).toBeVisible();

    await signOut(page);
    await signIn(page, email, temporaryPassword);
    await expect(page).toHaveURL(/\/dashboard\/profile\?change=required/);
    await expect(page.getByText("Password change required")).toBeVisible();

    await page.getByLabel("Current password").fill(temporaryPassword);
    await page.getByLabel(/^New password/).fill(newPassword);
    await page.getByLabel("Confirm new password").fill(newPassword);
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(
      page.getByText("Password updated. Your account is now secured."),
    ).toBeVisible();

    await page.goto("/dashboard");
    await expect(
      page.getByRole("heading", { name: `Supply desk for ${fullName}` }),
    ).toBeVisible();
    const dashboardNav = page.getByRole("navigation", { name: "Dashboard" });
    await expect(
      dashboardNav.getByRole("link", { name: /Orders/ }),
    ).toBeVisible();
    await expect(
      dashboardNav.getByRole("link", { name: /Account Requests/ }),
    ).toHaveCount(0);
    await expect(
      dashboardNav.getByRole("link", { name: /Users & Roles/ }),
    ).toHaveCount(0);
    await expect(
      dashboardNav.getByRole("link", { name: /Service Requests/ }),
    ).toHaveCount(0);
  });

  test("manages users manually and opens the Delivery dashboard template", async ({
    page,
  }) => {
    const email = uniqueEmail("delivery");
    const fullName = "Omar Delivery";
    const password = "StrongPass123";

    await signIn(page, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD);
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.goto("/dashboard/users");
    await expect(
      page.getByRole("heading", { name: "Users & roles" }),
    ).toBeVisible();

    await page.getByLabel("Full name").fill(fullName);
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Mobile number (optional)").fill("01100000000");
    await page.getByLabel("Role").selectOption("Delivery");
    await page.getByLabel("Initial password").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(
      page.getByText(`Account created for ${fullName} (${email}) as Delivery.`),
    ).toBeVisible();
    const userCard = page.locator("li").filter({ hasText: email });
    await expect(userCard).toBeVisible();
    await expect(userCard.getByText("Delivery", { exact: true })).toBeVisible();

    await userCard.getByRole("button", { name: "Suspend" }).click();
    await expect(
      userCard.getByText("Suspended", { exact: true }),
    ).toBeVisible();
    await userCard.getByRole("button", { name: "Reactivate" }).click();
    await expect(userCard.getByText("Active", { exact: true })).toBeVisible();

    await signOut(page);
    await signIn(page, email, password);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", { name: "Dispatch & delivery board" }),
    ).toBeVisible();

    const dashboardNav = page.getByRole("navigation", { name: "Dashboard" });
    await expect(
      dashboardNav.getByRole("link", { name: /Orders/ }),
    ).toBeVisible();
    await expect(
      dashboardNav.getByRole("link", { name: /Service Requests/ }),
    ).toHaveCount(0);

    await page.goto("/dashboard/users");
    await expect(page).toHaveURL(/\/dashboard\?forbidden=1$/);
    await expect(
      page.getByText("Your role does not have access to that page."),
    ).toBeVisible();

    await page.goto("/dashboard/orders");
    await expect(
      page.getByRole("heading", { name: "Orders", exact: true }),
    ).toBeVisible();
  });

  test("creates a PrintVendor account and opens the production board", async ({
    page,
  }) => {
    const email = uniqueEmail("printvendor");
    const fullName = "Nour PrintVendor";
    const password = "StrongPass123";

    await signIn(page, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD);
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.goto("/dashboard/users");
    await expect(
      page.getByRole("heading", { name: "Users & roles" }),
    ).toBeVisible();
    await page.getByLabel("Full name").fill(fullName);
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Role").selectOption("PrintVendor");
    await page.getByLabel("Initial password").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.locator("li").filter({ hasText: email })).toBeVisible();

    await signOut(page);
    await signIn(page, email, password);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", { name: "Production board" }),
    ).toBeVisible();
  });
});
