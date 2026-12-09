import "server-only";

import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

config({ path: [".env.local", ".env"], quiet: true });

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://placeholder:placeholder@localhost:5432/placeholder";

export const pool = new Pool({ connectionString, max: 5 });
pool.on("error", (error) => {
  console.error("Unexpected Neon database pool error:", error.message);
});

export const db = drizzle(pool, { schema });

export function hasDatabaseUrl() {
  return Boolean(process.env.DATABASE_URL);
}
