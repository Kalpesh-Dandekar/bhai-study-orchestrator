import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as schema from "./schema";

export type BhaiDb = ReturnType<typeof drizzle<typeof schema>>;

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function resolveDatabasePath(databasePath = process.env.DATABASE_PATH ?? "./backend/data/bhai.db") {
  return path.isAbsolute(databasePath) ? databasePath : path.resolve(repositoryRoot, databasePath);
}

export function createDatabase(databasePath?: string) {
  const resolved = resolveDatabasePath(databasePath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const sqlite = new Database(resolved);
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("journal_mode = WAL");
  return { db: drizzle(sqlite, { schema }), sqlite, path: resolved };
}

let singleton: ReturnType<typeof createDatabase> | undefined;
export function getDatabase() { return singleton ??= createDatabase(); }
export function closeDatabase() { singleton?.sqlite.close(); singleton = undefined; }
