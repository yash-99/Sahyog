import { db } from "@/lib/db";

/** Integration tests run against shayog_test (see tests/setup.ts). This guard prevents accidents. */
export async function resetTestDb() {
  const url = process.env.DATABASE_URL ?? "";
  if (!url.includes("shayog_test")) throw new Error("Refusing to reset a non-test database");
  const tables = await db.$queryRaw<
    { tablename: string }[]
  >`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (tables.length) {
    await db.$executeRawUnsafe(
      `TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`,
    );
  }
}

export const emptyDoc = {
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: "x" }] }],
};
