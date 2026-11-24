<script setup lang="ts">
import { computed } from 'vue'
import type { PlacedConnection } from '../lib/cloneTargets'

const props = defineProps<{ placed: PlacedConnection; showProject?: boolean }>()

const conn = computed(() => props.placed.conn)
const color = computed(() => conn.value.color || 'var(--text-faint)')
const environmentSaysProduction = computed(() => /prod/i.test(props.placed.environment))

const detail = computed(() => {
  const c = conn.value
  const location = props.placed.server ?? c.host
  const database = c.database && c.database !== c.name ? c.database : ''
  return [props.showProject ? props.placed.project : '', location, database].filter(Boolean).join(' · ')
})
</script>

<template>
  <span class="identity" :style="{ '--conn': color }">
    <span class="stripe" />
    <span class="text">
      <span class="name" :title="conn.name">{{ conn.name }}</span>
      <span v-if="detail" class="detail">{{ detail }}</span>
    </span>
    <span class="tags">
      <span v-if="conn.readOnly" class="tag">Read-only</span>
      <span v-if="conn.production && !environmentSaysProduction" class="tag danger">Production</span>
      <span class="tag env" :class="{ danger: conn.production }">{{ placed.environment }}</span>
    </span>
  </span>
</template>

<style scoped>
.identity {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}
.stripe {
  flex: none;
  align-self: stretch;
  width: 4px;
  min-height: 30px;
  border-radius: 2px;
  background: var(--conn);
}
.text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
  text-align: left;
}
.name,
.detail {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.name {
  font-size: var(--fs-base);
  font-weight: 600;
  color: var(--text);
}
.detail {
  font-size: var(--fs-xs);
  color: var(--text-dim);
}
.tags {
  display: flex;
  flex: none;
  gap: 5px;
  max-width: 50%;
}
.tag {
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  font-size: var(--fs-xs);
  color: var(--text-dim);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tag.env {
  font-weight: 600;
  color: var(--text);
  background: color-mix(in srgb, var(--conn) 18%, transparent);
  border-color: color-mix(in srgb, var(--conn) 55%, transparent);
}
.tag.danger {
  font-weight: 600;
  color: var(--danger-text);
  background: color-mix(in srgb, var(--danger) 14%, transparent);
  border-color: var(--danger);
}
</style>
