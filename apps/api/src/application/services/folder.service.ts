import type { FileEntry } from "../../domain/file-entry";
import type { FolderFlatRow, FolderTreeNode } from "../../domain/folder-node";
import { EmptyFolderError, FolderNotFoundError } from "../errors/folder.errors";
import type { FolderRepository } from "../ports/folder.repository";
import { buildFolderTrees } from "./folder-tree.builder";

export type FolderContents = {
  folders: FolderFlatRow[];
  files: FileEntry[];
};

export class FolderService {
  constructor(private readonly folders: FolderRepository) {}

  async getFolderTree(): Promise<FolderTreeNode[]> {
    const rows = await this.folders.listAllFolders();
    return buildFolderTrees(rows);
  }

  async getFolderContents(folderId: string): Promise<FolderContents> {
    const exists = await this.folders.existsById(folderId);
    if (!exists) {
      throw new FolderNotFoundError(folderId);
    }

    const [folders, files] = await Promise.all([
      this.folders.listDirectChildFolders(folderId),
      this.folders.listDirectFiles(folderId),
    ]);

    if (folders.length === 0 && files.length === 0) {
      throw new EmptyFolderError(folderId);
    }

    return { folders, files };
  }

  async searchFolders(query: string, limit = 50): Promise<FolderFlatRow[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];
    return this.folders.searchFoldersByName(trimmed, limit);
  }
}
