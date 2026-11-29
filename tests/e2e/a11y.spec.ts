import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Accessibility checks with axe-core against WCAG 2.1 A/AA (BRD 10.2, Prompt 7.2). */
const PAGES = [
  ["homepage", "/"],
  ["programme page", "/our-work/education"],
  ["contact page", "/contact"],
  ["form page", "/get-involved/volunteer"],
  ["story page", "/stories/reviving-the-village-pond"],
  ["admin login", "/admin/login"],
] as const;

for (const [name, path] of PAGES) {
  test(`${name} has no serious or critical axe violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    const report = serious.map(
      (v) =>
        `${v.id} (${v.impact}): ${v.help} -> ${v.nodes
          .map((n) => n.target.join(" "))
          .slice(0, 3)
          .join(" | ")}`,
    );
    expect(report, report.join("\n")).toEqual([]);
  });
}

test("the hero carousel does not autoplay for users who prefer reduced motion", async ({ browser }) => {
  const ctx = await browser.newContext({
    reducedMotion: "reduce",
    storageState: "test-results/.auth/consent.json",
  });
  const page = await ctx.newPage();
  await page.goto("/");
  const firstSlide = page.getByRole("group", { name: "1 of 4" });
  await expect(firstSlide).toBeVisible();
  await page.waitForTimeout(8000);
  await expect(firstSlide).toBeVisible();
  await ctx.close();
});
