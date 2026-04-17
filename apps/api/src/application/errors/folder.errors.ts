export class FolderNotFoundError extends Error {
  constructor(folderId: string) {
    super(`Folder ${folderId} was not found.`);
    this.name = "FolderNotFoundError";
  }
}

export class EmptyFolderError extends Error {
  constructor(folderId: string) {
    super(`Folder ${folderId} has no direct subfolders or files.`);
    this.name = "EmptyFolderError";
  }
}

export class DataSchemaMismatchError extends Error {
  constructor(message = "Database schema is not up to date.") {
    super(message);
    this.name = "DataSchemaMismatchError";
  }
}
