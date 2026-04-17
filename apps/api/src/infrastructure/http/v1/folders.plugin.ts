import { Elysia, t } from "elysia";
import {
  DataSchemaMismatchError,
  EmptyFolderError,
  FolderNotFoundError,
} from "../../../application/errors/folder.errors";
import type { FolderService } from "../../../application/services/folder.service";

export function foldersV1Plugin(folderService: FolderService) {
  return new Elysia({ prefix: "/folders" })
    .get(
      "/tree",
      async () => {
        const tree = await folderService.getFolderTree();
        return { data: tree };
      },
      {
        detail: { tags: ["Folders"], summary: "Full folder tree" },
      },
    )
    .get(
      "/search",
      async ({ query, set }) => {
        const q = query.q ?? "";
        if (!q.trim()) {
          set.status = 400;
          return { error: { code: "INVALID_QUERY", message: "Query parameter q is required" } };
        }
        const limit = query.limit ? Number(query.limit) : 50;
        const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 200) : 50;
        const rows = await folderService.searchFolders(q, safeLimit);
        return { data: rows };
      },
      {
        query: t.Object({
          q: t.Optional(t.String()),
          limit: t.Optional(t.String()),
        }),
        detail: { tags: ["Folders"], summary: "Search folders by name" },
      },
    )
    .get(
      "/:folderId/contents",
      async ({ params, set }) => {
        const folderId = params.folderId;
        try {
          const contents = await folderService.getFolderContents(folderId);
          return { data: contents };
        } catch (error) {
          if (error instanceof FolderNotFoundError) {
            set.status = 404;
            return {
              error: {
                code: "FOLDER_NOT_FOUND",
                message: "Selected folder does not exist.",
              },
            };
          }

          if (error instanceof EmptyFolderError) {
            set.status = 404;
            return {
              error: {
                code: "FOLDER_EMPTY",
                message: "This folder has no direct files or subfolders yet.",
              },
            };
          }

          if (error instanceof DataSchemaMismatchError) {
            set.status = 500;
            return {
              error: {
                code: "SCHEMA_OUTDATED",
                message: "Server schema is outdated. Please run database migrations.",
              },
            };
          }

          throw error;
        }
      },
      {
        params: t.Object({ folderId: t.String({ format: "uuid" }) }),
        detail: { tags: ["Folders"], summary: "Direct child folders and files" },
      },
    );
}
