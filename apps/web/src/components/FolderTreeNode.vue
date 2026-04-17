<script setup lang="ts">
import { computed } from "vue";
import type { FolderTreeNodeDto } from "../types/api";

const props = defineProps<{
  node: FolderTreeNodeDto;
  depth: number;
  selectedId: string | null;
  expandedIds: ReadonlySet<string>;
}>();

const emit = defineEmits<{
  select: [id: string];
  toggle: [id: string];
}>();

const hasChildren = computed(() => props.node.children.length > 0);
const isExpanded = computed(() => props.expandedIds.has(props.node.id));
const isSelected = computed(() => props.selectedId === props.node.id);

function onRowClick() {
  emit("select", props.node.id);
}

function onChevronClick(event: MouseEvent) {
  event.stopPropagation();
  if (!hasChildren.value) return;
  emit("toggle", props.node.id);
}
</script>

<template>
  <div class="node">
    <div
      class="row"
      :class="{ selected: isSelected }"
      :style="{ paddingLeft: `${8 + depth * 16}px` }"
      role="treeitem"
      :aria-expanded="hasChildren ? isExpanded : undefined"
      @click="onRowClick"
    >
      <button
        type="button"
        class="chevron"
        :class="{ placeholder: !hasChildren, open: isExpanded }"
        :disabled="!hasChildren"
        aria-label="Toggle"
        @click="onChevronClick"
      >
        ›
      </button>
      <span class="icon" aria-hidden="true">📁</span>
      <span class="name">{{ node.name }}</span>
    </div>

    <div v-if="hasChildren && isExpanded" class="children" role="group">
      <FolderTreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :depth="depth + 1"
        :selected-id="selectedId"
        :expanded-ids="expandedIds"
        @select="emit('select', $event)"
        @toggle="emit('toggle', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  cursor: default;
  user-select: none;
  border-radius: 4px;
}

.row:hover {
  background: #f3f4f6;
}

.row.selected {
  background: #dbeafe;
}

.chevron {
  width: 18px;
  height: 18px;
  border: none;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
  line-height: 1;
  font-size: 14px;
  transform: rotate(0deg);
  transition: transform 120ms ease;
}

.chevron.open {
  transform: rotate(90deg);
}

.chevron.placeholder {
  visibility: hidden;
  pointer-events: none;
}

.icon {
  font-size: 14px;
}

.name {
  font-size: 13px;
  color: #111827;
}

.children {
  position: relative;
}
</style>
