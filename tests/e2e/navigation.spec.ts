import { expect, test } from "@playwright/test";

test.describe("mobile menu (375px, keyboard only)", () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test("opens, traps focus, closes with Escape and returns focus", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", { name: "Main menu" });
    await expect(dialog).toBeVisible();
    // The panel must cover the full viewport height (not be clipped by the sticky header).
    const box = await dialog.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(790);
    expect(box!.y).toBe(0);
    await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();

    // Tab many times: focus must stay inside the dialog.
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press("Tab");
      const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
      expect(inside).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("Get Involved button is visible on mobile (FR-004)", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("banner").getByRole("link", { name: "Get Involved" })).toBeVisible();
  });
});

test.describe("desktop navigation (1280px)", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("dropdown opens with keyboard and closes with Escape", async ({ page }) => {
    await page.goto("/");
    const ourWork = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Our Work" });
    await ourWork.focus();
    await page.keyboard.press("Enter");
    await expect(ourWork).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("link", { name: "Water Conservation" }).first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(ourWork).toHaveAttribute("aria-expanded", "false");
    await expect(ourWork).toBeFocused();
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });
});

test.describe("page templates", () => {
  test("programme, about and campaign pages render with metadata", async ({ page }) => {
    for (const [path, heading] of [
      ["/about", "About Us"],
      ["/our-work/education", "Education"],
      ["/our-work/health", "Health"],
      ["/campaigns/plant-a-tree-for-halol", "Plant a Tree for Halol (sample campaign)"],
    ] as const) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path}$`));
      expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
    }
  });

  test("unknown programme returns 404", async ({ page }) => {
    const res = await page.goto("/our-work/does-not-exist");
    expect(res?.status()).toBe(404);
  });
});
