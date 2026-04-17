import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ?? "postgres://explorer:explorer@127.0.0.1:5433/explorer";

const client = postgres(connectionString, { max: 10 });

export const db = drizzle(client, { schema });

export type Database = typeof db;
