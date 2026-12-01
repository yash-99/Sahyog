import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: "postgresql://neondb_owner:npg_K1mZ2nqNUWcx@ep-divine-mode-bdq24zp2-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require" ?? "",
  },
});
