import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/lib/schema.ts",
  out: "./drizzle",
  dialect: "sqlite", // ✅ بدل driver
  dbCredentials: {
    url: "./data.db",
  },
});
