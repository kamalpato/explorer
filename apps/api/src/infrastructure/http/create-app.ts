import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import type { FolderService } from "../../application/services/folder.service";
import { foldersV1Plugin } from "./v1/folders.plugin";

export function createApp(folderService: FolderService) {
  return (
    new Elysia()
      .use(
        cors({
          origin: true,
          methods: ["GET", "OPTIONS"],
        }),
      )
      .get("/health", () => ({ status: "ok" }))
      .group("/api/v1", (app) => app.use(foldersV1Plugin(folderService)))
  );
}
