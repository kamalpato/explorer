import { describe, expect, it } from "bun:test";
import type { FolderRepository } from "../src/application/ports/folder.repository";
import { FolderService } from "../src/application/services/folder.service";
import { createApp } from "../src/infrastructure/http/create-app";

class StubRepo implements FolderRepository {
  async listAllFolders() {
    return [
      { id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", parentId: null, name: "root" },
      { id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", parentId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", name: "child" },
    ];
  }

  async listDirectChildFolders(folderId: string) {
    if (folderId === "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa") {
      return [{ id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", parentId: folderId, name: "child" }];
    }
    return [];
  }

  async existsById(folderId: string) {
    return folderId === "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
  }

  async listDirectFiles(_folderId: string) {
    return [];
  }

  async searchFoldersByName() {
    return [];
  }
}

describe("HTTP /api/v1/folders", () => {
  const app = createApp(new FolderService(new StubRepo()));

  it("returns a folder tree", async () => {
    const res = await app.handle(new Request("http://localhost/api/v1/folders/tree"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: unknown };
    expect(Array.isArray(body.data)).toBe(true);
  });

  it("returns folder contents", async () => {
    const res = await app.handle(
      new Request("http://localhost/api/v1/folders/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/contents"),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { folders: unknown[] } };
    expect(body.data.folders).toHaveLength(1);
  });

  it("returns user-facing error when folder does not exist", async () => {
    const res = await app.handle(
      new Request("http://localhost/api/v1/folders/cccccccc-cccc-cccc-cccc-cccccccccccc/contents"),
    );
    expect(res.status).toBe(404);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe("FOLDER_NOT_FOUND");
  });
});
