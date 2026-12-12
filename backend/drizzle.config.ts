import { defineConfig } from "drizzle-kit";
import path from "node:path";
import { fileURLToPath } from "node:url";

const backendRoot = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(backendRoot, "..");

export default defineConfig({
  schema: path.join(backendRoot, "db/schema.ts"),
  out: path.join(backendRoot, "drizzle"),
  dialect: "sqlite",
  dbCredentials: { url: process.env.DATABASE_PATH ? path.resolve(repositoryRoot, process.env.DATABASE_PATH) : path.join(backendRoot, "data/bhai.db") },
});
