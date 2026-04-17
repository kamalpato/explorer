<script setup lang="ts">
import { ref, watch } from "vue";
import type { FolderTreeNodeDto } from "../types/api";
import { buildParentIdMap, collectAncestorIds } from "../composables/useParentMap";
import FolderTreeNode from "./FolderTreeNode.vue";

const props = defineProps<{
  roots: FolderTreeNodeDto[];
  selectedId: string | null;
}>();

const emit = defineEmits<{
  select: [id: string];
}>();

const expandedIds = ref(new Set<string>());

watch(
  () => props.roots,
  (roots) => {
    if (roots.length === 1) {
      expandedIds.value = new Set([roots[0].id]);
    }
  },
  { immediate: true },
);

watch(
  () => [props.selectedId, props.roots] as const,
  ([id, roots]) => {
    if (!id || roots.length === 0) return;
    const parentMap = buildParentIdMap(roots);
    const ancestors = collectAncestorIds(id, parentMap);
    const next = new Set(expandedIds.value);
    for (const a of ancestors) next.add(a);
    expandedIds.value = next;
  },
);

function toggle(id: string) {
  const next = new Set(expandedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expandedIds.value = next;
}

function select(id: string) {
  emit("select", id);
}
</script>

<template>
  <div class="tree" role="tree">
    <FolderTreeNode
      v-for="node in roots"
      :key="node.id"
      :node="node"
      :depth="0"
      :selected-id="selectedId"
      :expanded-ids="expandedIds"
      @select="select"
      @toggle="toggle"
    />
  </div>
</template>

<style scoped>
.tree {
  padding: 8px 4px;
}
</style>
