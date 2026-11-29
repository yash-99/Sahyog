import "server-only";
import { db } from "@/lib/db";
import type { AuditAction } from "@/lib/generated/prisma/enums";
import type { Prisma } from "@/lib/generated/prisma/client";

/** Fields never written to the audit log. */
const IGNORED = new Set(["updatedAt", "createdAt", "passwordHash"]);
const LONG = 200;

function summarise(v: unknown): unknown {
  if (v instanceof Date) return v.toISOString();
  if (v && typeof v === "object") return "[rich content]";
  if (typeof v === "string" && v.length > LONG) return `${v.slice(0, LONG)}…`;
  return v ?? null;
}

/** Returns { field: { from, to } } for fields whose value changed (FR-106). */
export function diffChanges(before: Record<string, unknown> | null, after: Record<string, unknown>) {
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  for (const [key, to] of Object.entries(after)) {
    if (IGNORED.has(key)) continue;
    const from = before ? before[key] : undefined;
    const same =
      from instanceof Date && to instanceof Date
        ? from.getTime() === to.getTime()
        : JSON.stringify(from ?? null) === JSON.stringify(to ?? null);
    if (!same) changes[key] = { from: summarise(from), to: summarise(to) };
  }
  return changes;
}

export async function writeAudit(entry: {
  user: { id: string; email: string } | null;
  action: AuditAction;
  entityType: string;
  entityId: string;
  entityLabel?: string | null;
  changes?: Record<string, unknown> | null;
}) {
  await db.auditLog.create({
    data: {
      userId: entry.user?.id ?? null,
      userEmail: entry.user?.email ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      entityLabel: entry.entityLabel ?? null,
      changes: (entry.changes ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  });
}
