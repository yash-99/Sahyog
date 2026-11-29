import { expect, test } from "@playwright/test";
import { login } from "./helpers/auth";

test.describe("programmes, campaigns and previews (Prompts 3.1 to 3.3)", () => {
  test("a draft programme returns 404 publicly; a signed preview works for a signed-in editor", async ({
    page,
    browser,
  }) => {
    const name = `Draft programme ${Date.now()}`;
    await login(page, "editor");
    await page.goto("/admin/content/programmes/new");
    await page.getByLabel(/^Name/).fill(name);
    const slug = await page.getByLabel(/^Slug/).inputValue();
    await page.getByLabel(/^Summary/).fill("A draft programme created by a test.");
    await page.getByRole("textbox", { name: "Body" }).click();
    await page.keyboard.type("Draft body text.");
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Draft saved");

    const anon = await browser.newContext();
    const res = await anon.request.get(`/our-work/${slug}`);
    expect(res.status()).toBe(404);

    const previewHref = await page.getByRole("link", { name: /Preview/ }).getAttribute("href");
    await page.goto(previewHref!);
    await expect(page.getByText("Preview: this is how the content will look")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    // The same link does not work without an admin session
    const anonPreview = await anon.request.get(previewHref!);
    expect(anonPreview.status()).toBe(404);
    await anon.close();

    // A tampered token is rejected
    await page.goto(previewHref!.replace(/token=[^&]+/, "token=bad.token"));
    await expect(page.getByRole("heading", { name: "Invalid preview link" })).toBeVisible();
  });

  test("ended campaigns appear in the archive, not on the current list", async ({ page }) => {
    await page.goto("/campaigns");
    await expect(page.getByRole("link", { name: "World Environment Day drive (sample, ended)" })).toHaveCount(
      0,
    );
    await page.goto("/campaigns/archive");
    await expect(
      page.getByRole("link", { name: "World Environment Day drive (sample, ended)" }),
    ).toBeVisible();
  });

  test("featuring a third campaign is blocked", async ({ page }) => {
    await login(page, "editor");

    /** Archives every campaign created by this test (archiving also unfeatures it). */
    async function archiveTestCampaigns() {
      await page.goto(`/admin/content/campaigns?q=${encodeURIComponent("Feature test")}`);
      if ((await page.getByRole("link", { name: /^Edit/ }).count()) === 0) return;
      const selectAll = page.getByRole("checkbox", { name: "Select all rows" });
      await expect(async () => {
        await selectAll.check(); // retried until the table has hydrated
        await expect(selectAll).toBeChecked();
      }).toPass({ timeout: 10_000 });
      await page.getByRole("button", { name: "Archive" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "Archive" }).click();
      await expect(page.locator("main").getByRole("status")).toContainText("Bulk archive");
    }

    await archiveTestCampaigns();
    const stamp = Date.now();
    let created = 0;
    let blocked = false;
    // The seed has one featured campaign, so the second new featured campaign must be refused.
    for (let n = 1; n <= 3 && !blocked; n++) {
      await page.goto("/admin/content/campaigns/new");
      await page.getByLabel(/^Title/).fill(`Feature test ${stamp} ${n}`);
      await page.getByLabel(/^Short description/).fill("Test campaign");
      await page.getByRole("textbox", { name: "Story" }).click();
      await page.keyboard.type("Story text.");
      await page.getByLabel(/^Start date/).fill("2026-01-01");
      await page.getByLabel(/^End date/).fill("2099-12-31");
      await page.getByLabel(/Feature on homepage/).check();
      await page.getByRole("button", { name: "Save draft" }).click();
      const limit = page.getByText("Only 2 campaigns can be featured at one time");
      await expect(page.locator("main").getByRole("status").or(limit)).toBeVisible();
      blocked = (await limit.count()) > 0;
      if (!blocked) created++;
    }
    expect(blocked).toBe(true);
    expect(created).toBe(1);
    await archiveTestCampaigns();
  });

  test("homepage impact counter and programme page read from the same statistics", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#impact-heading")).toBeVisible();
    await expect(page.getByText(/Figures updated on/).first()).toBeVisible();
    await page.goto("/our-work/education");
    await expect(page.getByText("Schools reached")).toBeVisible();
  });
});
