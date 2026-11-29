import { expect, test } from "@playwright/test";
import { login, withFreshIp } from "./helpers/auth";
import { findMessage } from "./helpers/mailpit";

test.describe("site management (FR-108)", () => {
  test("reordering a navigation item in admin changes the public header", async ({ page, browser }) => {
    await login(page, "editor");
    await page.goto("/admin/navigation");
    const anon = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const labels = async () =>
      anon.getByRole("navigation", { name: "Main" }).locator(":scope > ul > li").allInnerTexts();
    await anon.goto("/");
    const before = (await labels()).map((t) => t.trim());
    expect(before.indexOf("Our Work")).toBe(before.indexOf("About") + 1);

    const mainNav = page.getByRole("region", { name: "Main navigation" });
    await mainNav.getByRole("button", { name: "Move Our Work up" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Order updated");
    await anon.goto("/");
    const after = (await labels()).map((t) => t.trim());
    expect(after.indexOf("Our Work")).toBe(after.indexOf("About") - 1);

    // restore original order
    await mainNav.getByRole("button", { name: "Move Our Work down" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Order updated");
    await anon.close();
  });

  test("hiding a homepage section removes it from the homepage", async ({ page, browser }) => {
    await login(page, "editor");
    await page.goto("/admin/homepage");
    await page.getByRole("button", { name: "Hide Government schemes" }).click();
    await expect(page.getByRole("button", { name: "Show Government schemes" })).toBeVisible();
    const anon = await browser.newPage();
    await anon.goto("/");
    await expect(anon.locator('[data-section="schemes"]')).toHaveCount(0);
    await page.getByRole("button", { name: "Show Government schemes" }).click();
    await expect(page.getByRole("button", { name: "Hide Government schemes" })).toBeVisible();
    await anon.goto("/");
    await expect(anon.locator('[data-section="schemes"]')).toHaveCount(1);
    await anon.close();
  });
});

test.describe("scheduling (FR-102, BRD 15)", () => {
  test("a story scheduled for the future is Scheduled in admin and not public yet", async ({
    page,
    request,
  }) => {
    await login(page, "editor");
    await page.goto("/admin/content/stories/new");
    await page.getByLabel(/^Title/).fill(`Scheduled story ${Date.now()}`);
    const slug = await page.getByLabel(/^Slug/).inputValue();
    await page.getByLabel(/^Category/).fill("Education");
    await page.getByRole("textbox", { name: "Body" }).click();
    await page.keyboard.type("Body.");
    await page.getByLabel("Schedule for (IST)").fill("2099-01-01T09:00");
    await page.getByRole("button", { name: "Schedule" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Scheduled");
    await expect(page.getByText(/Goes live/)).toBeVisible();
    expect((await request.get(`/stories/${slug}`)).status()).toBe(404);
  });

  test("scheduling in the past is refused", async ({ page }) => {
    await login(page, "editor");
    await page.goto("/admin/content/stories/new");
    await page.getByLabel(/^Title/).fill(`Past schedule ${Date.now()}`);
    await page.getByLabel(/^Category/).fill("Education");
    await page.getByRole("textbox", { name: "Body" }).click();
    await page.keyboard.type("Body.");
    await page.getByLabel("Schedule for (IST)").fill("2020-01-01T09:00");
    await page.getByRole("button", { name: "Schedule" }).click();
    await expect(page.getByText("Choose a future date and time")).toBeVisible();
  });
});

test.describe("internship resume (FR-081, Prompt 4.2)", () => {
  test("resume upload is private and downloadable only through a signed admin link", async ({
    page,
    browser,
    request,
  }) => {
    await withFreshIp(page);
    const email = `intern.${Date.now()}@example.org`;
    await page.goto("/get-involved/internship");
    const main = page.locator("main");
    await main.getByLabel(/^Full name/).fill("Riya Desai");
    await main.getByLabel(/^Email/).fill(email);
    await main.getByLabel(/^Phone/).fill("98250 12345");
    await main.getByLabel(/^College or university/).fill("MSU Baroda");
    await main.getByLabel(/^Course/).fill("MSW");
    await main.getByLabel(/^Area of interest/).selectOption("Education");
    await main.getByLabel(/^Duration/).selectOption("2 months");
    await main.getByLabel(/^Resume/).setInputFiles({
      name: "Riya CV.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n% test resume\n"),
    });
    await main.getByLabel(/I agree/).check();
    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Submit application" }).click();
    await expect(main.getByRole("status")).toContainText("Thank you for applying");

    const mail = await findMessage(
      process.env.FORM_INBOX_INTERNSHIP ?? "internship@sahyog.local",
      "Internship application",
    );
    const id = mail.Text.match(/admin\/submissions\/(\w+)/)![1];

    // Editors can download via a short-lived signed link
    const admin = await browser.newPage();
    await login(admin, "editor");
    await admin.goto(`/admin/submissions/${id}`);
    const href = await admin.getByRole("link", { name: /Download resume/ }).getAttribute("href");
    const ok = await admin.request.get(href!);
    expect(ok.status()).toBe(200);
    expect(ok.headers()["content-type"]).toBe("application/pdf");

    // A tampered token is refused, and so is a request without an admin session
    expect((await admin.request.get(href!.replace(/token=[^&]+/, "token=x.y"))).status()).toBe(410);
    expect((await request.get(href!)).status()).toBe(403);

    // A viewer cannot open submissions at all
    const viewer = await browser.newPage();
    await login(viewer, "viewer");
    await viewer.goto(`/admin/submissions/${id}`);
    await expect(viewer.getByRole("heading", { name: "You do not have access to this page" })).toBeVisible();
    await admin.close();
    await viewer.close();
  });
});

test.describe("global layout content (FR-005, FR-008, FR-009, FR-053)", () => {
  test("footer shows the organisation, office address, phone, email and legal links", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText("Sahyog Vikas Foundation");
    await expect(footer).toContainText("Vaghodia");
    await expect(footer.getByRole("link", { name: "+91 87589 88711" })).toHaveAttribute(
      "href",
      "tel:+918758988711",
    );
    await expect(footer.getByRole("link", { name: "sahyogvikashfoundation2011@gmail.com" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Privacy Policy" })).toBeVisible();
  });

  test("homepage shows accreditations and partner logos", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Accreditations and recognition" })).toBeVisible();
    await expect(page.getByRole("img", { name: "ONGC" }).first()).toBeAttached();
  });

  test("governance page lists downloadable policy and financial documents", async ({ page }) => {
    await page.goto("/about/governance");
    await expect(page.getByText("Audited financials")).toBeVisible();
    await expect(page.getByRole("link", { name: /Download.*Child Protection Policy/ })).toBeVisible();
  });
});
