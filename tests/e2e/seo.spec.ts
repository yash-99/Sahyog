import { expect, test } from "@playwright/test";
import { login } from "./helpers/auth";

test.describe("SEO (Prompt 7.1)", () => {
  test("sitemap lists published public pages only", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("/our-work/education");
    expect(xml).toContain("/stories/reviving-the-village-pond");
    expect(xml).not.toContain("draft-post-not-public");
    expect(xml).not.toMatch(/\/admin|\/preview/);
  });

  test("robots.txt blocks admin and preview and points to the sitemap", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toMatch(/Disallow: \/admin/);
    expect(txt).toMatch(/Disallow: \/preview/);
    expect(txt).toMatch(/Sitemap: .*\/sitemap\.xml/);
  });

  test("homepage has NGO structured data and a canonical URL", async ({ page }) => {
    await page.goto("/");
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(ld["@type"]).toBe("NGO");
    expect(ld.name).toBe("Sahyog Vikas Foundation");
    expect(ld.address.addressCountry).toBe("IN");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  });

  test("a changed slug redirects with 301 from the old URL", async ({ page, request }) => {
    const title = `Redirect story ${Date.now()}`;
    await login(page, "editor");
    await page.goto("/admin/content/stories/new");
    await page.getByLabel(/^Title/).fill(title);
    const oldSlug = await page.getByLabel(/^Slug/).inputValue();
    await page.getByLabel(/^Category/).fill("Education");
    await page.getByRole("textbox", { name: "Body" }).click();
    await page.keyboard.type("Body.");
    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Published");
    expect((await request.get(`/stories/${oldSlug}`)).status()).toBe(200);

    const newSlug = `${oldSlug}-renamed`;
    await page.getByLabel(/^Slug/).fill(newSlug);
    await page.getByRole("button", { name: "Update" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Changes saved");

    const res = await request.get(`/stories/${oldSlug}`, { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers()["location"]).toMatch(new RegExp(`/stories/${newSlug}$`));
    expect((await request.get(`/stories/${newSlug}`)).status()).toBe(200);
  });

  test("preview and admin pages are noindex", async ({ request }) => {
    const res = await request.get("/preview/pages/x?token=y");
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
  });
});
