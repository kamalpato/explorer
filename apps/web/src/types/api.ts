export type FolderTreeNodeDto = {
  id: string;
  name: string;
  children: FolderTreeNodeDto[];
};

export type FolderRowDto = {
  id: string;
  parentId: string | null;
  name: string;
};

export type FileRowDto = {
  id: string;
  name: string;
  sizeBytes: number;
};

export type FolderContentsDto = {
  folders: FolderRowDto[];
  files: FileRowDto[];
};
