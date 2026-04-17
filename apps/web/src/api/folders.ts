import type { FolderContentsDto, FolderRowDto, FolderTreeNodeDto } from "../types/api";

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    let parsedMessage: string | undefined;
    try {
      const parsed = JSON.parse(text) as { error?: { message?: string } };
      parsedMessage = parsed.error?.message;
    } catch {
      // Fall back to raw response body if it's not JSON.
    }
    if (parsedMessage) throw new Error(parsedMessage);
    throw new Error(`Request failed (${response.status}): ${text}`);
  }
  return (await response.json()) as T;
}

const base = import.meta.env.VITE_API_BASE?.replace(/\/$/, "") ?? "";

export async function fetchFolderTree(): Promise<FolderTreeNodeDto[]> {
  const res = await fetch(`${base}/api/v1/folders/tree`);
  const body = await parseJson<{ data: FolderTreeNodeDto[] }>(res);
  return body.data;
}

export async function fetchFolderContents(folderId: string): Promise<FolderContentsDto> {
  const res = await fetch(`${base}/api/v1/folders/${folderId}/contents`);
  const body = await parseJson<{ data: FolderContentsDto }>(res);
  return body.data;
}

export async function searchFolders(query: string, limit = 50): Promise<FolderRowDto[]> {
  const params = new URLSearchParams({ q: query, limit: String(limit) });
  const res = await fetch(`${base}/api/v1/folders/search?${params.toString()}`);
  const body = await parseJson<{ data: FolderRowDto[] }>(res);
  return body.data;
}
