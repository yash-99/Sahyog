import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";
import { getDummyHash, verifyPassword } from "@/lib/password";
import { RULES, isLimited, recordHit } from "@/lib/rate-limit";
import type { Role } from "@/lib/rbac";

/**
 * Credential check used by Auth.js (FR-100). SECURITY: human review required.
 * - Rate limit: 5 failed attempts per 15 minutes per IP and per email (Prompt 2.2).
 * - Constant-ish timing when the email does not exist (dummy hash verify).
 * - Inactive users cannot sign in.
 */
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(256),
});

export type LoginResult =
  | { ok: true; user: { id: string; email: string; name: string; role: Role } }
  | { ok: false; reason: "invalid" | "rate_limited" };

export const loginKeys = (ip: string, email: string) => [`login:ip:${ip}`, `login:email:${email}`];

export async function checkCredentials(input: unknown, ip: string): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const { email, password } = parsed.data;
  const keys = loginKeys(ip, email);

  if (await isLimited(keys, RULES.login)) return { ok: false, reason: "rate_limited" };

  const user = await db.user.findUnique({ where: { email } });
  const valid = user
    ? await verifyPassword(user.passwordHash, password)
    : await verifyPassword(await getDummyHash(), password);

  if (!user || !valid || !user.active) {
    await recordHit(keys);
    return { ok: false, reason: "invalid" };
  }

  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  return { ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
}
