<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { fetchFolderContents, fetchFolderTree, searchFolders } from "./api/folders";
import type { FolderContentsDto, FolderTreeNodeDto } from "./types/api";
import FolderTree from "./components/FolderTree.vue";
import ContentsPanel from "./components/ContentsPanel.vue";

const tree = ref<FolderTreeNodeDto[]>([]);
const loadError = ref<string | null>(null);
const selectedId = ref<string | null>(null);
const contents = ref<FolderContentsDto | null>(null);
const contentsLoading = ref(false);
const contentsError = ref<string | null>(null);

const searchQuery = ref("");
const searchResults = ref<Awaited<ReturnType<typeof searchFolders>>>([]);
const searchLoading = ref(false);

const selectedName = computed(() => {
  if (!selectedId.value) return "";
  const map = new Map<string, string>();
  const walk = (nodes: FolderTreeNodeDto[]) => {
    for (const n of nodes) {
      map.set(n.id, n.name);
      if (n.children.length) walk(n.children);
    }
  };
  walk(tree.value);
  return map.get(selectedId.value) ?? "";
});

const panelTitle = computed(() => (selectedId.value ? selectedName.value : "Contents"));

async function loadTree() {
  loadError.value = null;
  try {
    tree.value = await fetchFolderTree();
  } catch (e) {
    loadError.value = e instanceof Error ? e.message : "Failed to load tree";
  }
}

async function loadContents(id: string) {
  contentsLoading.value = true;
  contentsError.value = null;
  try {
    contents.value = await fetchFolderContents(id);
  } catch (e) {
    contents.value = null;
    contentsError.value = e instanceof Error ? e.message : "Failed to load contents";
  } finally {
    contentsLoading.value = false;
  }
}

function onSelectFolder(id: string) {
  selectedId.value = id;
}

watch(
  selectedId,
  (id) => {
    if (!id) {
      contents.value = null;
      return;
    }
    void loadContents(id);
  },
  { immediate: false },
);

let searchTimer: number | undefined;
watch(searchQuery, (q) => {
  window.clearTimeout(searchTimer);
  const trimmed = q.trim();
  if (!trimmed) {
    searchResults.value = [];
    return;
  }
  searchTimer = window.setTimeout(async () => {
    searchLoading.value = true;
    try {
      searchResults.value = await searchFolders(trimmed);
    } catch {
      searchResults.value = [];
    } finally {
      searchLoading.value = false;
    }
  }, 250);
});

function applySearchResult(id: string) {
  selectedId.value = id;
}

onMounted(() => {
  void loadTree();
});
</script>

<template>
  <div class="app">
    <header class="top">
      <div class="brand">Explorer</div>
      <label class="search">
        <span class="sr-only">Search folders</span>
        <input v-model="searchQuery" type="search" placeholder="Search folders…" autocomplete="off" />
        <span v-if="searchLoading" class="hint">Searching…</span>
      </label>
      <div v-if="searchResults.length" class="results">
        <button
          v-for="r in searchResults"
          :key="r.id"
          type="button"
          class="result"
          @click="applySearchResult(r.id)"
        >
          {{ r.name }}
        </button>
      </div>
    </header>

    <main class="main">
      <aside class="sidebar">
        <div class="sidebar-header">Folders</div>
        <div v-if="loadError" class="banner error">{{ loadError }}</div>
        <div class="sidebar-body">
          <FolderTree :roots="tree" :selected-id="selectedId" @select="onSelectFolder" />
        </div>
      </aside>

      <ContentsPanel
        :title="panelTitle"
        :contents="contents"
        :loading="contentsLoading"
        :error="contentsError"
      />
    </main>
  </div>
</template>

<style scoped>
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  color: #111827;
  background: #ffffff;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji",
    "Segoe UI Emoji";
}

.top {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.brand {
  font-weight: 700;
  font-size: 14px;
}

.search {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.search input {
  width: min(520px, 100%);
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  font-size: 13px;
}

.hint {
  font-size: 12px;
  color: #6b7280;
}

.results {
  position: absolute;
  left: 12px;
  right: 12px;
  top: 48px;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}

.result {
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 12px;
  cursor: pointer;
}

.result:hover {
  background: #eef2ff;
  border-color: #c7d2fe;
}

.main {
  flex: 1;
  display: grid;
  grid-template-columns: 320px 1fr;
  min-height: 0;
}

.sidebar {
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.sidebar-header {
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  border-bottom: 1px solid #f3f4f6;
}

.sidebar-body {
  flex: 1;
  overflow: auto;
}

.banner {
  padding: 8px 12px;
  font-size: 12px;
}

.banner.error {
  background: #fef2f2;
  color: #991b1b;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
</style>
