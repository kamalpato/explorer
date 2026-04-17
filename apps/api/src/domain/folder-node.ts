/** API-facing folder tree node (nested). */
export type FolderTreeNode = {
  id: string;
  name: string;
  children: FolderTreeNode[];
};

/** Flat row from persistence before tree assembly. */
export type FolderFlatRow = {
  id: string;
  parentId: string | null;
  name: string;
};
