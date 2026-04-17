import type { FileEntry } from "../../domain/file-entry";
import type { FolderFlatRow } from "../../domain/folder-node";

export interface FolderRepository {
  listAllFolders(): Promise<FolderFlatRow[]>;
  existsById(folderId: string): Promise<boolean>;
  listDirectChildFolders(folderId: string): Promise<FolderFlatRow[]>;
  listDirectFiles(folderId: string): Promise<FileEntry[]>;
  searchFoldersByName(query: string, limit: number): Promise<FolderFlatRow[]>;
}
