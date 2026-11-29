import { expect, test } from "@playwright/test";
import { withFreshIp } from "./helpers/auth";
import { findMessage } from "./helpers/mailpit";

test.describe("public forms (FR-080 to FR-088)", () => {
  test.beforeEach(async ({ page }) => withFreshIp(page));

  test("volunteer form stores a submission and emails the volunteer inbox without PII in the subject", async ({
    page,
  }) => {
    const unique = `asha.${Date.now()}@example.org`;
    await page.goto("/get-involved/volunteer");
    await page
      .locator("main")
      .getByLabel(/^Full name/)
      .fill("Asha Patel");
    await page
      .locator("main")
      .getByLabel(/^Email/)
      .fill(unique);
    await page
      .locator("main")
      .getByLabel(/^Phone/)
      .fill("98765 43210");
    await page.locator("main").getByLabel(/^City/).fill("Vadodara");
    await page
      .locator("main")
      .getByLabel(/^Area of interest/)
      .selectOption("Education");
    await page
      .locator("main")
      .getByLabel(/^Availability/)
      .selectOption("Weekends");
    await page
      .locator("main")
      .getByLabel(/I agree that Sahyog Vikas Foundation/)
      .check();
    await page.waitForTimeout(3100); // minimum time-to-submit spam check
    await page.getByRole("button", { name: "Register as a volunteer" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Thank you for registering");

    const mail = await findMessage(
      process.env.FORM_INBOX_VOLUNTEER ?? "volunteer@sahyog.local",
      "Volunteer registration",
    );
    expect(mail.Subject).toMatch(/^\[Website\] Volunteer registration #[A-Z0-9]{8}$/);
    expect(mail.Subject).not.toContain("Asha");
    expect(mail.Text).toContain(unique);
  });

  test("shows accessible, linked error messages", async ({ page }) => {
    await page.goto("/contact");
    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Send message" }).click();
    const summary = page.locator("main").getByRole("alert");
    await expect(summary).toContainText("Please fix the errors below");
    const email = page.locator("main").getByLabel(/^Email/);
    await expect(email).toHaveAttribute("aria-invalid", "true");
    const describedBy = await email.getAttribute("aria-describedby");
    await expect(page.locator(`#${describedBy}`)).toContainText("email");
  });

  test("a bot filling the honeypot gets a normal response but nothing is emailed", async ({ page }) => {
    const unique = `bot.${Date.now()}@example.org`;
    await page.goto("/contact");
    await page
      .locator("main")
      .getByLabel(/^Full name/)
      .fill("Spam Bot");
    await page
      .locator("main")
      .getByLabel(/^Email/)
      .fill(unique);
    await page
      .locator("main")
      .getByLabel(/^Subject/)
      .fill("Buy now");
    await page
      .locator("main")
      .getByLabel(/^Message/)
      .fill("Cheap offers for everyone today");
    await page
      .locator("main")
      .getByLabel(/I agree/)
      .check();
    await page
      .locator("main")
      .locator('input[name="website"]')
      .evaluate((el: HTMLInputElement) => (el.value = "http://spam.example"));
    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Thank you");
    await expect(
      findMessage(process.env.FORM_INBOX_CONTACT ?? "contact@sahyog.local", unique, 2000),
    ).rejects.toThrow();
  });
});

test.describe("newsletter double opt-in (FR-086)", () => {
  test("subscribe, confirm from email, then unsubscribe", async ({ page }) => {
    await withFreshIp(page);
    const email = `reader.${Date.now()}@example.org`;
    await page.goto("/newsletter");
    const form = page.locator("main").getByRole("form", { name: "Newsletter sign-up" });
    await form.getByLabel("Email address").fill(email);
    await form.getByRole("checkbox").check();
    await page.waitForTimeout(3100);
    await form.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.locator("main").getByRole("status")).toContainText("Check your inbox");

    const mail = await findMessage(email, "confirm your subscription");
    const confirm = mail.Text.match(/https?:\/\/\S+\/api\/newsletter\/confirm\?token=\S+/)![0];
    const unsub = mail.Text.match(/https?:\/\/\S+\/api\/newsletter\/unsubscribe\?token=\S+/)![0];
    const toLocal = (u: string) => new URL(u).pathname + new URL(u).search;

    await page.goto(toLocal(confirm));
    await expect(page.getByRole("heading", { name: "Subscription confirmed" })).toBeVisible();
    await page.goto(toLocal(unsub));
    await expect(page.getByRole("heading", { name: "You have been unsubscribed" })).toBeVisible();
  });
});

test.describe("careers and events (FR-085, FR-046)", () => {
  test("expired job postings are hidden; apply opens the form with the job pre-selected", async ({
    page,
  }) => {
    await page.goto("/careers");
    await expect(page.getByRole("heading", { name: "Programme Coordinator (sample posting)" })).toBeVisible();
    await expect(page.getByText("Field Officer (sample, closed)")).toHaveCount(0);
    await page.getByRole("link", { name: "Apply for Programme Coordinator (sample posting)" }).click();
    await expect(page).toHaveURL(/\/careers\/apply\?job=programme-coordinator/);
    await expect(page.getByLabel(/^Role/).locator("option:checked")).toHaveText(/Programme Coordinator/);
  });

  test("event registration links open in a new tab with rel=noopener noreferrer", async ({ page }) => {
    await page.goto("/events");
    const link = page.getByRole("link", { name: /^Register/ }).first();
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
