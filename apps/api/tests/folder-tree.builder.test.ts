import { describe, expect, it } from "bun:test";
import { buildFolderTrees } from "../src/application/services/folder-tree.builder";

describe("buildFolderTrees", () => {
  it("builds nested trees with sorted siblings", () => {
    const rows = [
      { id: "1", parentId: null, name: "root" },
      { id: "2", parentId: "1", name: "b-child" },
      { id: "3", parentId: "1", name: "a-child" },
      { id: "4", parentId: "3", name: "nested" },
    ];

    const trees = buildFolderTrees(rows);
    expect(trees).toHaveLength(1);
    expect(trees[0].name).toBe("root");
    expect(trees[0].children.map((c) => c.name)).toEqual(["a-child", "b-child"]);
    expect(trees[0].children[0].children.map((c) => c.name)).toEqual(["nested"]);
  });

  it("supports multiple roots", () => {
    const rows = [
      { id: "a", parentId: null, name: "z" },
      { id: "b", parentId: null, name: "y" },
    ];
    const trees = buildFolderTrees(rows);
    expect(trees.map((t) => t.name)).toEqual(["y", "z"]);
  });

  it("handles empty input", () => {
    expect(buildFolderTrees([])).toEqual([]);
  });
});
