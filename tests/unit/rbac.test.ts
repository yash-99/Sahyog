import { describe, expect, it } from "vitest";
import { can, ROLES, type Action, type Resource, type Role } from "@/lib/rbac";

const u = (role: Role) => ({ role, active: true });

describe("can(user, action, resource) (FR-101)", () => {
  it("SUPER_ADMIN can do everything including purge and user management", () => {
    for (const r of [
      "content",
      "campaign",
      "document",
      "site",
      "submission",
      "subscriber",
      "user",
    ] as Resource[]) {
      for (const a of ["read", "create", "update", "publish", "delete", "purge"] as Action[])
        expect(can(u("SUPER_ADMIN"), a, r)).toBe(true);
    }
  });

  it("EDITOR manages content and campaigns but not users, subscribers, or permanent delete", () => {
    const e = u("EDITOR");
    expect(can(e, "publish", "content")).toBe(true);
    expect(can(e, "update", "campaign")).toBe(true);
    expect(can(e, "update", "site")).toBe(true);
    expect(can(e, "read", "submission")).toBe(true);
    expect(can(e, "purge", "content")).toBe(false);
    expect(can(e, "read", "user")).toBe(false);
    expect(can(e, "read", "subscriber")).toBe(false);
  });

  it("FUNDRAISING manages campaigns and supporter leads, content is read-only", () => {
    const f = u("FUNDRAISING");
    expect(can(f, "publish", "campaign")).toBe(true);
    expect(can(f, "read", "submission")).toBe(true);
    expect(can(f, "read", "subscriber")).toBe(true);
    expect(can(f, "read", "content")).toBe(true);
    expect(can(f, "update", "content")).toBe(false);
    expect(can(f, "update", "site")).toBe(false);
  });

  it("FINANCE is read-only (reports, documents, audit)", () => {
    const f = u("FINANCE");
    expect(can(f, "read", "document")).toBe(true);
    expect(can(f, "read", "audit")).toBe(true);
    for (const a of ["create", "update", "publish", "delete", "purge"] as Action[]) {
      for (const r of ["content", "campaign", "document", "statistic", "site"] as Resource[])
        expect(can(f, a, r)).toBe(false);
    }
    expect(can(f, "read", "submission")).toBe(false);
  });

  it("VIEWER can only read content and cannot open editors", () => {
    const v = u("VIEWER");
    expect(can(v, "read", "content")).toBe(true);
    expect(can(v, "read", "campaign")).toBe(true);
    expect(can(v, "update", "campaign")).toBe(false);
    expect(can(v, "read", "submission")).toBe(false);
    expect(can(v, "read", "audit")).toBe(false);
  });

  it("inactive or missing users can do nothing", () => {
    for (const role of ROLES) expect(can({ role, active: false }, "read", "content")).toBe(false);
    expect(can(null, "read", "content")).toBe(false);
  });
});
