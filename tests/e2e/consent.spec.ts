import { expect, test } from "@playwright/test";

test.describe("cookie consent (FR-093, Prompt 6.1)", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("banner shows on first visit; no analytics before consent; analytics allowed after Accept", async ({
    page,
    context,
  }) => {
    const analyticsRequests: string[] = [];
    page.on("request", (r) => {
      if (/googletagmanager|google-analytics/.test(r.url())) analyticsRequests.push(r.url());
    });
    await page.goto("/");
    const banner = page.getByRole("region", { name: "Cookie consent" });
    await expect(banner).toBeVisible();
    expect(await page.evaluate(() => window.svAnalyticsEnabled)).toBe(false);
    expect(analyticsRequests).toEqual([]);

    await banner.getByRole("button", { name: "Accept all" }).click();
    await expect(banner).toBeHidden();
    expect(await page.evaluate(() => window.svAnalyticsEnabled)).toBe(true);

    const cookie = (await context.cookies()).find((c) => c.name === "sv_consent");
    expect(cookie).toBeDefined();
    const days = (cookie!.expires * 1000 - Date.now()) / 86400000;
    expect(days).toBeGreaterThan(360);
    expect(days).toBeLessThan(367);

    await page.reload();
    await expect(page.getByRole("region", { name: "Cookie consent" })).toHaveCount(0);
  });

  test("Reject non-essential keeps analytics and embeds off", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Reject non-essential" }).click();
    expect(await page.evaluate(() => window.svAnalyticsEnabled)).toBe(false);
    await page.goto("/films");
    await page.getByTestId("video-play").first().click();
    await expect(page.getByRole("group", { name: "Video consent" })).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);
  });

  test("Manage options links to the cookie settings page, where choices can be saved", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Manage options" }).click();
    await expect(page).toHaveURL(/\/cookies$/);
    await page.getByRole("checkbox", { name: /Third-party embeds/ }).check();
    await page.getByRole("button", { name: "Save choices" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("saved for 12 months");
    await page.goto("/films");
    await page.getByTestId("video-play").first().click();
    await expect(page.locator("iframe")).toHaveCount(1); // embeds allowed: plays immediately
  });

  test("privacy policy and terms are published, dated, and marked for legal review", async ({ page }) => {
    await page.goto("/privacy-policy");
    await expect(page.getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeVisible();
    await expect(page.getByText(/Last updated:/)).toBeVisible();
    await expect(page.getByText(/Legal review required/).first()).toBeVisible();
    await page.goto("/terms");
    await expect(page.getByText(/All rights reserved|may not be reproduced/).first()).toBeVisible();
  });
});
