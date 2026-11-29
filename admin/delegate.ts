import "server-only";
import { db } from "@/lib/db";

/** Minimal typed view of a Prisma model delegate, used by the generic CRUD framework. */
export interface Delegate {
  findMany(args?: unknown): Promise<Record<string, unknown>[]>;
  findUnique(args: unknown): Promise<Record<string, unknown> | null>;
  findFirst(args: unknown): Promise<Record<string, unknown> | null>;
  count(args?: unknown): Promise<number>;
  create(args: unknown): Promise<Record<string, unknown>>;
  update(args: unknown): Promise<Record<string, unknown>>;
  updateMany(args: unknown): Promise<{ count: number }>;
  delete(args: unknown): Promise<Record<string, unknown>>;
}

export function delegateFor(model: string): Delegate {
  const d = (db as unknown as Record<string, Delegate>)[model];
  if (!d) throw new Error(`Unknown model: ${model}`);
  return d;
}
