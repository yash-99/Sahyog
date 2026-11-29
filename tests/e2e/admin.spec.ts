import { expect, test } from "@playwright/test";
import { login, withFreshIp, users } from "./helpers/auth";

test.describe("admin authentication and roles (FR-100, FR-101)", () => {
  test("unauthenticated users are sent to the login page", async ({ page }) => {
    await page.goto("/admin/content/stories");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fcontent%2Fstories/);
  });

  test("wrong password shows an error", async ({ page }) => {
    await withFreshIp(page);
    await page.goto("/admin/login");
    await page.getByLabel("Email", { exact: true }).fill(`wrong-${Date.now()}@sahyog.local`);
    await page.getByLabel("Password", { exact: true }).fill("definitely-wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("incorrect");
  });

  test("rate limit triggers after 5 failed attempts", async ({ page }) => {
    await withFreshIp(page);
    const email = `nobody-${Date.now()}@sahyog.local`;
    await page.goto("/admin/login");
    for (let i = 0; i < 5; i++) {
      await page.getByLabel("Email", { exact: true }).fill(email);
      await page.getByLabel("Password", { exact: true }).fill("wrong-password-123");
      await Promise.all([
        page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/admin/login")),
        page.getByRole("button", { name: "Sign in" }).click(),
      ]);
      await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
      await expect(page.locator("main").getByRole("alert")).toContainText("incorrect");
    }
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill("wrong-password-123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("Too many sign-in attempts");
  });

  test("a viewer cannot open the campaigns editor", async ({ page }) => {
    await login(page, "viewer");
    await page.goto("/admin/content/campaigns");
    await expect(page.getByRole("heading", { name: "Campaigns" })).toBeVisible();
    await expect(page.getByRole("link", { name: /New campaign/ })).toHaveCount(0);
    await page.getByRole("link", { name: /^Edit/ }).first().click();
    await expect(page.getByRole("heading", { name: "You do not have access to this page" })).toBeVisible();
  });

  test("a viewer does not see submissions or users in the sidebar", async ({ page }) => {
    await login(page, "viewer");
    const nav = page.getByRole("navigation", { name: "Admin" }).first();
    await expect(nav.getByRole("link", { name: "Form submissions" })).toHaveCount(0);
    await expect(nav.getByRole("link", { name: "Users" })).toHaveCount(0);
  });
});

test.describe("content publishing (FR-102, FR-105, FR-106)", () => {
  test("editor creates a story, saves a draft, publishes it, and the audit log records it", async ({
    page,
  }) => {
    const title = `E2E story ${Date.now()}`;
    await login(page, "editor");
    await page.goto("/admin/content/stories/new");
    await page.getByLabel(/^Title/).fill(title);
    await expect(page.getByLabel(/^Slug/)).toHaveValue(/^e2e-story-\d+$/);
    const slug = await page.getByLabel(/^Slug/).inputValue();
    await page.getByLabel(/^Category/).fill("Education");
    await page.getByRole("textbox", { name: "Body" }).click();
    await page.keyboard.type("This story was written by an automated end-to-end test.");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Draft saved");

    // Draft is not public
    const draftRes = await page.request.get(`/stories/${slug}`);
    expect(draftRes.status()).toBe(404);

    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Published");

    // Change history shows create + publish
    const history = page.getByRole("complementary").filter({ hasText: "Change history" });
    await expect(history).toContainText("Publish");
    await expect(history).toContainText("Create");
    await expect(history).toContainText(users.editor.email);
  });

  test("publishing is blocked when an image has no alt text (FR-104)", async ({ page }) => {
    await login(page, "editor");
    await page.goto("/admin/content/stories/new");
    await page.getByLabel(/^Title/).fill(`Alt text check ${Date.now()}`);
    await page.getByLabel(/^Category/).fill("Health");
    await page.getByRole("textbox", { name: "Body" }).click();
    await page.keyboard.type("Body text.");
    await page.getByRole("button", { name: "Choose or upload" }).first().click();
    await page
      .getByLabel(/Upload a new image/)
      .setInputFiles("public/images/org/programmes/health/health-camps.jpg");
    await expect(page.getByLabel(/^Alt text/)).toBeVisible();
    await page.getByLabel(/^Alt text/).fill("");
    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("add alt text");
  });
});
