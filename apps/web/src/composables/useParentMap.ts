import type { FolderTreeNodeDto } from "../types/api";

/** Builds id -> parentId map by walking the loaded tree once. */
export function buildParentIdMap(nodes: FolderTreeNodeDto[]): Map<string, string | null> {
  const map = new Map<string, string | null>();

  const walk = (list: FolderTreeNodeDto[], parentId: string | null) => {
    for (const node of list) {
      map.set(node.id, parentId);
      if (node.children.length > 0) {
        walk(node.children, node.id);
      }
    }
  };

  walk(nodes, null);
  return map;
}

export function collectAncestorIds(folderId: string, parentMap: Map<string, string | null>): string[] {
  const ids: string[] = [];
  let current: string | null | undefined = parentMap.get(folderId) ?? null;
  while (current) {
    ids.push(current);
    current = parentMap.get(current) ?? null;
  }
  return ids;
}
