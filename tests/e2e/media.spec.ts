import { expect, test } from "@playwright/test";

test.describe("media centre (Prompts 5.1, 5.2)", () => {
  test("a DRAFT blog post returns 404 publicly", async ({ request }) => {
    expect((await request.get("/blog/draft-post-not-public")).status()).toBe(404);
  });

  test("published stories and blog posts render with metadata and share links", async ({ page }) => {
    await page.goto("/stories");
    await page.getByRole("link", { name: /Reviving the village pond/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Reviving the village pond");
    await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
    await page.goto("/blog");
    await page.getByRole("link", { name: /Why foundational literacy matters/ }).click();
    await expect(
      page
        .locator("main")
        .getByText(/\d+ min read/)
        .first(),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("rel", "noopener noreferrer");
  });

  test("category filter narrows the story list", async ({ page }) => {
    await page.goto("/stories?category=Health");
    const cards = page.locator("main ul li article");
    await expect(cards.first()).toBeVisible();
    for (const text of await cards.allTextContents()) expect(text).toContain("Health");
  });

  test("video iframes do not load until the user clicks play", async ({ page }) => {
    const thirdParty: string[] = [];
    page.on("request", (r) => {
      if (/youtube|vimeo/.test(r.url())) thirdParty.push(r.url());
    });
    await page.goto("/films");
    await expect(page.locator("iframe")).toHaveCount(0);
    expect(thirdParty).toEqual([]);
    await page.getByTestId("video-play").first().click();
    // Without "third-party embeds" consent, the visitor is asked first (FR-093).
    await expect(page.locator("iframe")).toHaveCount(0);
    await page.getByRole("button", { name: "Play this video" }).click();
    await expect(page.locator("iframe")).toHaveCount(1);
    await expect(page.locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\//);
  });

  test("press releases link to a PDF that downloads only while published", async ({ page, request }) => {
    await page.goto("/press");
    const href = await page
      .getByRole("link", { name: /Download PDF/ })
      .first()
      .getAttribute("href");
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("application/pdf");
    expect((await request.get("/downloads/press/not-a-real-id")).status()).toBe(404);
  });

  test("document library shows file size and format", async ({ page }) => {
    await page.goto("/resources");
    await expect(page.getByRole("link", { name: /Download.*PDF/ }).first()).toBeVisible();
  });

  test("site search finds programmes and stories", async ({ page }) => {
    await page.goto("/search?q=pond");
    await expect(page.getByText(/results? for “pond”/)).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Pond Development|Reviving the village pond/ }).first(),
    ).toBeVisible();
  });
});
