import { expect, type Page } from "@playwright/test";

export const users = {
  admin: {
    email: process.env.SEED_ADMIN_EMAIL ?? "admin@sahyog.local",
    password: process.env.SEED_ADMIN_PASSWORD ?? "",
  },
  editor: { email: "editor@sahyog.local", password: process.env.SEED_DEV_PASSWORD ?? "" },
  fundraising: { email: "fundraising@sahyog.local", password: process.env.SEED_DEV_PASSWORD ?? "" },
  finance: { email: "finance@sahyog.local", password: process.env.SEED_DEV_PASSWORD ?? "" },
  viewer: { email: "viewer@sahyog.local", password: process.env.SEED_DEV_PASSWORD ?? "" },
};

/** Each test gets its own fake client IP so per-IP rate limits never leak between tests. */
export async function withFreshIp(page: Page) {
  const ip = `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
  return ip;
}

export async function login(page: Page, who: keyof typeof users) {
  await withFreshIp(page);
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(users[who].email);
  await page.getByLabel("Password", { exact: true }).fill(users[who].password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}
