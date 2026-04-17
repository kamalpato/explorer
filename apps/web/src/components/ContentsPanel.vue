<script setup lang="ts">
import { formatBytes } from "../utils/format-bytes";
import type { FolderContentsDto } from "../types/api";

defineProps<{
  title: string;
  contents: FolderContentsDto | null;
  loading: boolean;
  error: string | null;
}>();
</script>

<template>
  <section class="panel">
    <header class="header">
      <h2>{{ title }}</h2>
    </header>

    <div v-if="loading" class="state">Loading…</div>
    <div v-else-if="error" class="state error">{{ error }}</div>
    <div v-else-if="!contents" class="state muted">Select a folder to view its contents.</div>

    <div v-else class="body">
      <div class="block">
        <h3>Folders</h3>
        <ul v-if="contents.folders.length" class="list">
          <li v-for="f in contents.folders" :key="f.id" class="item">
            <span class="glyph">📁</span>
            <span>{{ f.name }}</span>
          </li>
        </ul>
        <p v-else class="muted">No subfolders</p>
      </div>

      <div class="block">
        <h3>Files</h3>
        <ul v-if="contents.files.length" class="list">
          <li v-for="file in contents.files" :key="file.id" class="item">
            <span class="glyph">📄</span>
            <span class="grow">{{ file.name }}</span>
            <span class="meta">{{ formatBytes(file.sizeBytes) }}</span>
          </li>
        </ul>
        <p v-else class="muted">No files</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.header {
  padding: 10px 12px;
  border-bottom: 1px solid #e5e7eb;
  background: #fafafa;
}

.header h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.state {
  padding: 16px;
  color: #374151;
}

.state.error {
  color: #b91c1c;
}

.muted {
  color: #6b7280;
  font-size: 13px;
}

.body {
  padding: 12px;
  overflow: auto;
}

.block + .block {
  margin-top: 16px;
}

h3 {
  margin: 0 0 8px;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #6b7280;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-top: 1px solid #f3f4f6;
  font-size: 13px;
}

.item:first-child {
  border-top: none;
}

.glyph {
  width: 20px;
  text-align: center;
}

.grow {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta {
  font-variant-numeric: tabular-nums;
  color: #6b7280;
  font-size: 12px;
}
</style>
