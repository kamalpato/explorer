import { join } from "node:path";
import { readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const connectionString =
  process.env.DATABASE_URL ?? "postgres://explorer:explorer@127.0.0.1:5433/explorer";

const migrationClient = postgres(connectionString, { max: 1 });
const migrationDb = drizzle(migrationClient);

const migrationsFolder = join(import.meta.dir, "../../drizzle");
await ensureLegacySchemaCompatibility(migrationClient);

try {
  await migrate(migrationDb, { migrationsFolder });
} catch (error) {
  if (isDuplicateRelationError(error)) {
    await baselineExistingSchema(migrationClient, migrationsFolder);
    await migrate(migrationDb, { migrationsFolder });
  } else {
    throw error;
  }
}

await migrationClient.end();

console.log("Migrations applied.");

type JournalEntry = {
  when: number;
};

function isDuplicateRelationError(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    (error as { code?: string }).code === "42P07"
  );
}

async function baselineExistingSchema(
  client: postgres.Sql,
  localMigrationsFolder: string,
) {
  const hasFolders = await client<{ exists: boolean }[]>`
    SELECT EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'folders'
    ) AS "exists"
  `;
  const hasFiles = await client<{ exists: boolean }[]>`
    SELECT EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'files'
    ) AS "exists"
  `;

  if (!hasFolders[0]?.exists || !hasFiles[0]?.exists) {
    throw new Error("Migration failed and schema is incomplete; cannot auto-baseline safely.");
  }

  await client`CREATE SCHEMA IF NOT EXISTS "drizzle"`;
  await client`
    CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
      id SERIAL PRIMARY KEY,
      hash text NOT NULL,
      created_at numeric
    )
  `;

  const existing = await client<{ created_at: string | null }[]>`
    SELECT created_at FROM "drizzle"."__drizzle_migrations"
    ORDER BY created_at DESC
    LIMIT 1
  `;
  if (existing.length > 0) {
    return;
  }

  const journalPath = join(localMigrationsFolder, "meta/_journal.json");
  const journal = JSON.parse(readFileSync(journalPath, "utf8")) as { entries?: JournalEntry[] };
  const latestWhen = journal.entries?.at(-1)?.when;
  if (!latestWhen) {
    throw new Error("No local migration entries found for baseline.");
  }

  await client`
    INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at")
    VALUES ('manual-baseline', ${String(latestWhen)})
  `;
}

async function ensureLegacySchemaCompatibility(client: postgres.Sql) {
  await client`
    ALTER TABLE IF EXISTS "files"
    ADD COLUMN IF NOT EXISTS "size_bytes" bigint DEFAULT 0 NOT NULL
  `;
  await client`
    ALTER TABLE IF EXISTS "files"
    ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone DEFAULT now() NOT NULL
  `;
  await client.unsafe(`
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'files' AND column_name = 'size'
      ) THEN
        EXECUTE 'UPDATE "files" SET "size_bytes" = "size" WHERE "size_bytes" = 0';
      END IF;
    END $$;
  `);
  await client`
    ALTER TABLE IF EXISTS "folders"
    ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone DEFAULT now() NOT NULL
  `;
}
