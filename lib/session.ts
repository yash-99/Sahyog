import "server-only";
import { forbidden, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { can, type Action, type Resource, type Role } from "@/lib/rbac";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  active: boolean;
}

/** Returns the signed-in, active admin user (fresh from the database) or null. */
export async function getAdminUser(): Promise<AdminUser | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await db.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, active: true },
  });
  return user && user.active ? user : null;
}

/** For admin pages: redirects to the login page when not signed in. */
export async function requireAdmin(): Promise<AdminUser> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** For admin pages: renders 403 when the role lacks the permission. */
export async function requirePermission(action: Action, resource: Resource): Promise<AdminUser> {
  const user = await requireAdmin();
  if (!can(user, action, resource)) forbidden();
  return user;
}

/** For server actions / route handlers: returns the user or null (caller returns an error result). */
export async function authorize(action: Action, resource: Resource): Promise<AdminUser | null> {
  const user = await getAdminUser();
  return user && can(user, action, resource) ? user : null;
}
