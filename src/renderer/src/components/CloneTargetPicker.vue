<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import Icon from './Icon.vue'
import ConnectionIdentity from './ConnectionIdentity.vue'
import { useWorkspace } from '../stores/workspace'
import {
  filterTargetGroups,
  targetEnvironments,
  type PlacedConnection,
  type TargetGroup
} from '../lib/cloneTargets'

const props = defineProps<{ groups: TargetGroup[]; selectedId?: string }>()
const emit = defineEmits<{ select: [id: string]; cancel: [] }>()

const ws = useWorkspace()

const query = ref('')
const environment = ref<string | null>(null)
const activeId = ref('')
const inputEl = ref<HTMLInputElement>()
const listEl = ref<HTMLElement>()

const environments = computed(() => targetEnvironments(props.groups))
const visible = computed(() => filterTargetGroups(props.groups, query.value, environment.value))
const selectable = computed(() =>
  visible.value.flatMap((g) => g.targets).filter((t) => !t.conn.readOnly)
)

const optionId = (id: string): string => `clone-target-${id}`

watch(
  selectable,
  (list) => {
    if (list.some((t) => t.conn.id === activeId.value)) return
    const selected = list.find((t) => t.conn.id === props.selectedId)
    activeId.value = (selected ?? list[0])?.conn.id ?? ''
  },
  { immediate: true }
)

onMounted(() => inputEl.value?.focus())

function choose(t: PlacedConnection): void {
  if (!t.conn.readOnly) emit('select', t.conn.id)
}

function move(step: number): void {
  const list = selectable.value
  if (!list.length) return
  const at = list.findIndex((t) => t.conn.id === activeId.value)
  activeId.value = list[(at + step + list.length) % list.length].conn.id
  void nextTick(() =>
    listEl.value?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  )
}

function confirmActive(): void {
  const t = selectable.value.find((x) => x.conn.id === activeId.value)
  if (t) choose(t)
}

// Escape backs out one level at a time; only an empty, first-time picker lets it
// through to close the whole dialog.
function onEscape(e: KeyboardEvent): void {
  if (query.value) query.value = ''
  else if (props.selectedId) emit('cancel')
  else return
  e.stopPropagation()
}

function groupTitle(g: TargetGroup): string {
  return g.sameProject ? `This project · ${g.project}` : g.project
}
</script>

<template>
  <div class="picker" @keydown.escape="onEscape">
    <div class="search">
      <Icon name="search" :size="14" />
      <input
        ref="inputEl"
        v-model="query"
        role="combobox"
        aria-expanded="true"
        aria-controls="clone-target-list"
        aria-label="Search target databases"
        :aria-activedescendant="activeId ? optionId(activeId) : undefined"
        placeholder="Search by name, project, environment or host"
        spellcheck="false"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="confirmActive"
      />
      <button v-if="selectedId" class="btn btn-ghost back" @click="emit('cancel')">Cancel</button>
    </div>

    <div v-if="environments.length > 1" class="chips" role="group" aria-label="Filter by environment">
      <button class="chip" :class="{ on: !environment }" :aria-pressed="!environment" @click="environment = null">
        All
      </button>
      <button
        v-for="e in environments"
        :key="e"
        class="chip"
        :class="{ on: environment === e }"
        :aria-pressed="environment === e"
        @click="environment = environment === e ? null : e"
      >{{ e }}</button>
    </div>

    <div id="clone-target-list" ref="listEl" class="options" role="listbox" aria-label="Target databases">
      <div v-for="g in visible" :key="g.projectId" role="group" :aria-label="groupTitle(g)">
        <div class="group" :class="{ same: g.sameProject }">{{ groupTitle(g) }}</div>
        <div
          v-for="t in g.targets"
          :id="optionId(t.conn.id)"
          :key="t.conn.id"
          class="option"
          :class="{ active: t.conn.id === activeId, disabled: t.conn.readOnly }"
          role="option"
          :aria-selected="t.conn.id === selectedId"
          :aria-disabled="!!t.conn.readOnly"
          :data-active="t.conn.id === activeId"
          :title="t.conn.readOnly ? 'Read-only connections cannot be cloned into' : undefined"
          @mousemove="!t.conn.readOnly && (activeId = t.conn.id)"
          @click="choose(t)"
        >
          <ConnectionIdentity :placed="t" />
          <Icon v-if="t.conn.id === selectedId" name="check" :size="14" class="check" />
        </div>
        <div v-for="s in g.servers" :key="s.serverId" class="server">
          <ConnectionIdentity :placed="s" />
          <span v-if="ws.serverErrors[s.serverId]" class="server-error" :title="ws.serverErrors[s.serverId]">
            Could not connect
          </span>
          <button
            class="btn"
            :disabled="ws.serverLoading[s.serverId]"
            @click="ws.loadServerDatabases(s.serverId)"
          >{{ ws.serverLoading[s.serverId] ? 'Loading…' : 'List databases' }}</button>
        </div>
      </div>
      <div v-if="!visible.length" class="empty">No databases match your search.</div>
    </div>
  </div>
</template>

<style scoped>
.picker {
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.search {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 12px;
  min-height: 42px;
  background: var(--bg-input);
  color: var(--text-faint);
  border-bottom: 1px solid var(--border);
}
.search:focus-within {
  box-shadow: inset 0 -1px 0 var(--accent);
}
.search input {
  flex: 1;
  min-width: 0;
  background: none;
  border: none;
  outline: none;
  color: var(--text);
}
.search input::placeholder {
  color: var(--text-faint);
}
.back {
  padding: 4px 10px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  max-height: 72px;
  overflow-y: auto;
  padding: 9px 12px;
  border-bottom: 1px solid var(--border);
}
.chip {
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  font-size: var(--fs-xs);
  color: var(--text-dim);
}
.chip:hover {
  background: var(--bg-hover);
}
.chip.on {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent-text);
}
.options {
  height: min(46vh, 420px);
  overflow-y: auto;
  padding-bottom: 6px;
}
.group {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 9px 12px 6px;
  background: var(--bg-panel);
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--text-dim);
}
.group.same {
  color: var(--accent-text);
}
.option,
.server {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 6px;
  padding: 6px 8px;
  border-radius: var(--radius-sm);
}
.option {
  cursor: pointer;
}
.option.active {
  background: var(--bg-hover);
}
.option.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.server .btn {
  flex: none;
  padding: 4px 10px;
  font-size: var(--fs-xs);
}
.server-error {
  font-size: var(--fs-xs);
  color: var(--danger-text);
}
.check {
  color: var(--accent-text);
}
.empty {
  padding: 32px 12px;
  text-align: center;
  color: var(--text-dim);
}
</style>
