import { eq } from "drizzle-orm";
import { db } from "../infrastructure/db/client";
import { files, folders } from "../infrastructure/db/schema";

const ROOT_ID = "11111111-1111-1111-1111-111111111111";
const DOCS_ID = "22222222-2222-2222-2222-222222222222";
const PROJECTS_ID = "33333333-3333-3333-3333-333333333333";
const API_ID = "44444444-4444-4444-4444-444444444444";
const WEB_ID = "55555555-5555-5555-5555-555555555555";
const PICTURES_ID = "66666666-6666-6666-6666-666666666666";
const Y2024_ID = "77777777-7777-7777-7777-777777777777";
const DEEP_ID = "88888888-8888-8888-8888-888888888888";

async function main() {
  const existing = await db.select({ id: folders.id }).from(folders).where(eq(folders.id, ROOT_ID)).limit(1);
  if (existing.length > 0) {
    console.log("Seed already applied (root exists).");
    return;
  }

  await db.insert(folders).values([
    { id: ROOT_ID, parentId: null, name: "This PC" },
    { id: DOCS_ID, parentId: ROOT_ID, name: "Documents" },
    { id: PROJECTS_ID, parentId: DOCS_ID, name: "Projects" },
    { id: API_ID, parentId: PROJECTS_ID, name: "api" },
    { id: WEB_ID, parentId: PROJECTS_ID, name: "web" },
    { id: PICTURES_ID, parentId: ROOT_ID, name: "Pictures" },
    { id: Y2024_ID, parentId: PICTURES_ID, name: "2024" },
    { id: DEEP_ID, parentId: Y2024_ID, name: "Vacation" },
  ]);

  await db.insert(files).values([
    { folderId: API_ID, name: "package.json", sizeBytes: 1200 },
    { folderId: API_ID, name: "README.md", sizeBytes: 800 },
    { folderId: WEB_ID, name: "vite.config.ts", sizeBytes: 600 },
    { folderId: DEEP_ID, name: "beach.jpg", sizeBytes: 2_400_000 },
  ]);

  console.log("Seed completed.");
}

await main();
process.exit(0);
