import type { FolderFlatRow, FolderTreeNode } from "../../domain/folder-node";

/**
 * Assembles an ordered forest of folder trees from flat rows in O(n).
 * Children are sorted by name for stable Explorer-like ordering.
 */
export function buildFolderTrees(rows: FolderFlatRow[]): FolderTreeNode[] {
  const byId = new Map<string, FolderTreeNode>();
  const childIdsByParent = new Map<string | null, string[]>();

  for (const row of rows) {
    byId.set(row.id, { id: row.id, name: row.name, children: [] });
    const siblings = childIdsByParent.get(row.parentId) ?? [];
    siblings.push(row.id);
    childIdsByParent.set(row.parentId, siblings);
  }

  for (const ids of childIdsByParent.values()) {
    ids.sort((a, b) => {
      const na = byId.get(a)?.name ?? "";
      const nb = byId.get(b)?.name ?? "";
      return na.localeCompare(nb, undefined, { sensitivity: "base" });
    });
  }

  const attachChildren = (node: FolderTreeNode) => {
    const childIds = childIdsByParent.get(node.id) ?? [];
    for (const childId of childIds) {
      const child = byId.get(childId);
      if (!child) continue;
      node.children.push(child);
      attachChildren(child);
    }
  };

  const roots: FolderTreeNode[] = [];
  const rootIds = childIdsByParent.get(null) ?? [];
  for (const id of rootIds) {
    const node = byId.get(id);
    if (!node) continue;
    roots.push(node);
    attachChildren(node);
  }

  roots.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
  return roots;
}
