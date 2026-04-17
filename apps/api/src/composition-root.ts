import { FolderService } from "./application/services/folder.service";
import { db } from "./infrastructure/db/client";
import { createApp } from "./infrastructure/http/create-app";
import { DrizzleFolderRepository } from "./infrastructure/repositories/drizzle-folder.repository";

export function buildApplication() {
  const folderRepository = new DrizzleFolderRepository(db);
  const folderService = new FolderService(folderRepository);
  const app = createApp(folderService);
  return { app, folderService };
}
