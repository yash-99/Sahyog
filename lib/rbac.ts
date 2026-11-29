/**
 * Role-based access control (FR-101). Single permission matrix used by the admin UI and every server action.
 * SECURITY: human review required for any change to this matrix.
 *
 *  SUPER_ADMIN  everything, including users and permanent delete
 *  EDITOR       all website content (incl. campaigns), site structure, form submissions (read/update)
 *  FUNDRAISING  campaigns (full), supporter leads: form submissions and subscribers
 *  FINANCE      read-only: content, documents/reports, statistics, audit log
 *  VIEWER       read-only: content
 */
export type Role = "SUPER_ADMIN" | "EDITOR" | "FUNDRAISING" | "FINANCE" | "VIEWER";
export type Action = "read" | "create" | "update" | "publish" | "delete" | "purge";
export type Resource =
  "content" | "campaign" | "document" | "statistic" | "site" | "submission" | "subscriber" | "user" | "audit";

const ALL: Action[] = ["read", "create", "update", "publish", "delete", "purge"];
const MANAGE: Action[] = ["read", "create", "update", "publish", "delete"];
const READ: Action[] = ["read"];

const matrix: Record<Role, Partial<Record<Resource, Action[]>>> = {
  SUPER_ADMIN: {
    content: ALL,
    campaign: ALL,
    document: ALL,
    statistic: ALL,
    site: ALL,
    submission: ALL,
    subscriber: ALL,
    user: ALL,
    audit: READ,
  },
  EDITOR: {
    content: MANAGE,
    campaign: MANAGE,
    document: MANAGE,
    statistic: ["read", "update"],
    site: ["read", "update"],
    submission: ["read", "update"],
    audit: READ,
  },
  FUNDRAISING: {
    content: READ,
    campaign: MANAGE,
    statistic: READ,
    submission: ["read", "update"],
    subscriber: READ,
  },
  FINANCE: {
    content: READ,
    campaign: READ,
    document: READ,
    statistic: READ,
    audit: READ,
  },
  VIEWER: {
    content: READ,
    campaign: READ,
    document: READ,
    statistic: READ,
  },
};

export interface RbacUser {
  role: Role;
  active?: boolean;
}

/** Returns true if `user` may perform `action` on `resource`. Inactive or missing users can do nothing. */
export function can(user: RbacUser | null | undefined, action: Action, resource: Resource): boolean {
  if (!user || user.active === false) return false;
  return matrix[user.role]?.[resource]?.includes(action) ?? false;
}

export const ROLES: Role[] = ["SUPER_ADMIN", "EDITOR", "FUNDRAISING", "FINANCE", "VIEWER"];

export const roleLabels: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  EDITOR: "Editor",
  FUNDRAISING: "Fundraising",
  FINANCE: "Finance",
  VIEWER: "Viewer",
};
