import "dotenv/config";
import { defineConfig, env } from "prisma/config";

// Prisma 7 migrate URL (prefer DIRECT_URL non-pooler when set). Neon: https://neon.com/docs/guides/prisma
const datasourceUrl = process.env.DIRECT_URL ?? env("DATABASE_URL");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: datasourceUrl,
  },
});
