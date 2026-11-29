"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/session";
import { hashPassword, PASSWORD_MIN_LENGTH } from "@/lib/password";
import { writeAudit } from "@/lib/audit";
import { ROLES } from "@/lib/rbac";

/**
 * User management (FR-101), SUPER_ADMIN only. SECURITY: human review required.
 * Password policy: at least 12 characters (NIST SP 800-63B style: length over complexity rules).
 */
const createSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
  role: z.enum(ROLES as [string, ...string[]]),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
    .max(256),
});

const back = (q: string): never => redirect(`/admin/users?${q}`);

export async function createUser(formData: FormData) {
  const actor = await authorize("create", "user");
  if (!actor) back("error=permission");
  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) back(`error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const d = parsed.data!;
  if (await db.user.findUnique({ where: { email: d.email } }))
    back("error=A+user+with+this+email+already+exists");
  const user = await db.user.create({
    data: {
      name: d.name,
      email: d.email,
      role: d.role as (typeof ROLES)[number],
      passwordHash: await hashPassword(d.password),
    },
  });
  await writeAudit({
    user: actor,
    action: "CREATE",
    entityType: "user",
    entityId: user.id,
    entityLabel: user.email,
    changes: { role: { from: null, to: user.role } },
  });
  revalidatePath("/admin/users");
  back("ok=created");
}

export async function updateUser(id: string, formData: FormData) {
  const actor = await authorize("update", "user");
  if (!actor) back("error=permission");
  const role = z.enum(ROLES as [string, ...string[]]).safeParse(formData.get("role"));
  const active = formData.get("active") === "on";
  if (!role.success) back("error=Invalid+role");
  if (id === actor!.id && (!active || role.data !== "SUPER_ADMIN"))
    back("error=You+cannot+remove+your+own+Super+Admin+access");
  const before = await db.user.findUnique({ where: { id } });
  if (!before) back("error=User+not+found");
  await db.user.update({ where: { id }, data: { role: role.data as (typeof ROLES)[number], active } });
  await writeAudit({
    user: actor,
    action: "UPDATE",
    entityType: "user",
    entityId: id,
    entityLabel: before!.email,
    changes: { role: { from: before!.role, to: role.data }, active: { from: before!.active, to: active } },
  });
  revalidatePath("/admin/users");
  back("ok=updated");
}
