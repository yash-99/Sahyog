import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { checkCredentials } from "@/lib/auth-login";
import { hashPassword } from "@/lib/password";
import { resetTestDb } from "./helpers";

describe("admin login (FR-100, Prompt 2.2)", () => {
  beforeEach(async () => {
    await resetTestDb();
    await db.user.create({
      data: {
        email: "editor@test.local",
        name: "E",
        role: "EDITOR",
        passwordHash: await hashPassword("correct-horse-battery"),
      },
    });
  });

  it("succeeds with the right password and records last login", async () => {
    const res = await checkCredentials(
      { email: "Editor@Test.local", password: "correct-horse-battery" },
      "1.1.1.1",
    );
    expect(res.ok).toBe(true);
    const u = await db.user.findUnique({ where: { email: "editor@test.local" } });
    expect(u?.lastLoginAt).not.toBeNull();
  });

  it("fails with the wrong password or unknown email", async () => {
    expect((await checkCredentials({ email: "editor@test.local", password: "nope" }, "1.1.1.2")).ok).toBe(
      false,
    );
    expect((await checkCredentials({ email: "ghost@test.local", password: "nope" }, "1.1.1.2")).ok).toBe(
      false,
    );
  });

  it("rate limits after 5 failed attempts per email (even the right password is refused)", async () => {
    for (let i = 0; i < 5; i++)
      await checkCredentials({ email: "editor@test.local", password: "bad" }, `2.2.2.${i}`);
    const res = await checkCredentials(
      { email: "editor@test.local", password: "correct-horse-battery" },
      "3.3.3.3",
    );
    expect(res).toEqual({ ok: false, reason: "rate_limited" });
  });

  it("rate limits after 5 failed attempts per IP across emails", async () => {
    for (let i = 0; i < 5; i++)
      await checkCredentials({ email: `x${i}@test.local`, password: "bad" }, "9.9.9.9");
    expect(
      await checkCredentials({ email: "editor@test.local", password: "correct-horse-battery" }, "9.9.9.9"),
    ).toEqual({ ok: false, reason: "rate_limited" });
  });

  it("refuses inactive users", async () => {
    await db.user.update({ where: { email: "editor@test.local" }, data: { active: false } });
    expect(
      (await checkCredentials({ email: "editor@test.local", password: "correct-horse-battery" }, "4.4.4.4"))
        .ok,
    ).toBe(false);
  });
});
