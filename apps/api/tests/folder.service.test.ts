import { describe, expect, it } from "bun:test";
import { EmptyFolderError, FolderNotFoundError } from "../src/application/errors/folder.errors";
import type { FolderRepository } from "../src/application/ports/folder.repository";
import { FolderService } from "../src/application/services/folder.service";

class InMemoryFolderRepository implements FolderRepository {
  constructor(private readonly folders: import("../src/domain/folder-node").FolderFlatRow[]) {}

  async listAllFolders() {
    return this.folders;
  }

  async listDirectChildFolders(folderId: string) {
    return this.folders.filter((f) => f.parentId === folderId).sort((a, b) => a.name.localeCompare(b.name));
  }

  async existsById(folderId: string) {
    return this.folders.some((f) => f.id === folderId);
  }

  async listDirectFiles(_folderId: string) {
    return [];
  }

  async searchFoldersByName(query: string, limit: number) {
    return this.folders
      .filter((f) => f.name.toLowerCase().includes(query.toLowerCase()))
      .slice(0, limit);
  }
}

describe("FolderService", () => {
  it("returns nested tree", async () => {
    const repo = new InMemoryFolderRepository([
      { id: "1", parentId: null, name: "root" },
      { id: "2", parentId: "1", name: "child" },
    ]);
    const service = new FolderService(repo);
    const tree = await service.getFolderTree();
    expect(tree).toHaveLength(1);
    expect(tree[0].children).toHaveLength(1);
    expect(tree[0].children[0].name).toBe("child");
  });

  it("throws not found for unknown folder id", async () => {
    const repo = new InMemoryFolderRepository([{ id: "1", parentId: null, name: "root" }]);
    const service = new FolderService(repo);
    await expect(service.getFolderContents("2")).rejects.toBeInstanceOf(FolderNotFoundError);
  });

  it("throws empty folder error for empty existing folder", async () => {
    const repo = new InMemoryFolderRepository([{ id: "1", parentId: null, name: "root" }]);
    const service = new FolderService(repo);
    await expect(service.getFolderContents("1")).rejects.toBeInstanceOf(EmptyFolderError);
  });
});
