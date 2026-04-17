import { asc, eq, ilike } from "drizzle-orm";
import { DataSchemaMismatchError } from "../../application/errors/folder.errors";
import type { FolderRepository } from "../../application/ports/folder.repository";
import type { FileEntry } from "../../domain/file-entry";
import type { FolderFlatRow } from "../../domain/folder-node";
import type { Database } from "../db/client";
import { files, folders } from "../db/schema";

export class DrizzleFolderRepository implements FolderRepository {
  constructor(private readonly db: Database) {}

  async listAllFolders(): Promise<FolderFlatRow[]> {
    const rows = await this.db
      .select({
        id: folders.id,
        parentId: folders.parentId,
        name: folders.name,
      })
      .from(folders)
      .orderBy(asc(folders.name));

    return rows.map((r) => ({
      id: r.id,
      parentId: r.parentId,
      name: r.name,
    }));
  }

  async listDirectChildFolders(folderId: string): Promise<FolderFlatRow[]> {
    const rows = await this.db
      .select({
        id: folders.id,
        parentId: folders.parentId,
        name: folders.name,
      })
      .from(folders)
      .where(eq(folders.parentId, folderId))
      .orderBy(asc(folders.name));

    return rows.map((r) => ({
      id: r.id,
      parentId: r.parentId,
      name: r.name,
    }));
  }

  async existsById(folderId: string): Promise<boolean> {
    const rows = await this.db
      .select({ id: folders.id })
      .from(folders)
      .where(eq(folders.id, folderId))
      .limit(1);

    return rows.length > 0;
  }

  async listDirectFiles(folderId: string): Promise<FileEntry[]> {
    let rows: Array<{ id: string; name: string; sizeBytes: number }>;
    try {
      rows = await this.db
        .select({
          id: files.id,
          name: files.name,
          sizeBytes: files.sizeBytes,
        })
        .from(files)
        .where(eq(files.folderId, folderId))
        .orderBy(asc(files.name));
    } catch (error) {
      if (isMissingColumnError(error)) {
        throw new DataSchemaMismatchError(
          "Database schema is outdated. Please run the latest migrations.",
        );
      }
      throw error;
    }

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      sizeBytes: r.sizeBytes,
    }));
  }

  async searchFoldersByName(query: string, limit: number): Promise<FolderFlatRow[]> {
    const fragment = sanitizeIlikeFragment(query);
    if (!fragment) return [];

    const pattern = `%${fragment}%`;
    const rows = await this.db
      .select({
        id: folders.id,
        parentId: folders.parentId,
        name: folders.name,
      })
      .from(folders)
      .where(ilike(folders.name, pattern))
      .orderBy(asc(folders.name))
      .limit(limit);

    return rows.map((r) => ({
      id: r.id,
      parentId: r.parentId,
      name: r.name,
    }));
  }
}

function sanitizeIlikeFragment(value: string): string {
  return value.replaceAll("%", "").replaceAll("_", "").trim();
}

function isMissingColumnError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  // Postgres error code 42703 = undefined_column
  return "code" in error && (error as { code?: string }).code === "42703";
}
