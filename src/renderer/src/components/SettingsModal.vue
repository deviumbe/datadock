<script setup lang="ts">
import Icon from './Icon.vue'
import { ref, reactive, computed, nextTick, onBeforeUnmount, onMounted, useId } from 'vue'
import { useSettings } from '../stores/settings'
import { useUi } from '../stores/ui'
import { useTheme } from '../stores/theme'
import { useDialog } from '../lib/dialog'
import { useVault } from '../stores/vault'
import { useWorkspace } from '../stores/workspace'
import {
  presetsFor,
  UI_FONTS,
  CODE_FONTS,
  ICON_WEIGHTS,
  iconSetSupportsWeight,
  type ThemePreset
} from '../lib/theme'
import { ICON_SETS } from '../lib/iconSets'
import type {
  AiProvider,
  IconWeight,
  SshAuthMethod,
  SshProfile,
  SidebarLayout,
  SshProfileInput,
  ThemeColors,
  ThemeMode
} from '@shared/types'
import deviumLogo from '../assets/devium-logo.webp'

const uid = useId()

const settings = useSettings()
const ui = useUi()
const theme = useTheme()
const emit = defineEmits<{ close: [] }>()

type Section = 'ai' | 'appearance' | 'ssh' | 'mcp' | 'vault' | 'about'
const section = ref<Section>('ai')

const dialog = ref<HTMLElement>()
useDialog(dialog, { onEscape: () => void requestClose() })

const appVersion = ref('0.1.0')
onMounted(async () => {
  if (!settings.loaded) void settings.load()
  void settings.loadMcp()
  try {
    appVersion.value = await window.api.getVersion()
  } catch {
    /* keep fallback */
  }
})

// Per-provider draft inputs (key never comes back from main, so it starts blank).
const keyDraft = reactive<Record<string, string>>({})
const modelDraft = reactive<Record<string, string>>({})
const urlDraft = reactive<Record<string, string>>({})
const testState = reactive<Record<string, 'idle' | 'testing' | 'ok' | 'fail'>>({})
const testMsg = reactive<Record<string, string>>({})
// Auto-detected model lists per provider (populated by the "Detect" button).
const models = reactive<Record<string, string[]>>({})
const detectState = reactive<Record<string, 'idle' | 'loading' | 'fail'>>({})
const detectMsg = reactive<Record<string, string>>({})

// Turn raw provider/SDK errors into something a human can act on.
function humanizeAiError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e)
  if (/\b429\b|rate.?limit|quota|resource.?exhausted/i.test(msg))
    return 'Rate limit / quota exceeded (429). Wait a moment, or check your plan & quota with the provider.'
  if (/\b401\b|unauthor|invalid.*key|api key/i.test(msg))
    return 'Unauthorized (401) — the API key looks invalid or lacks access.'
  if (/\b403\b|permission|forbidden/i.test(msg))
    return 'Forbidden (403) — the key is valid but not permitted for this model/endpoint.'
  if (/\b404\b/.test(msg) || (/not.?found/i.test(msg) && /model/i.test(msg)))
    return 'Model not found (404) — pick a different model (try Detect).'
  if (/ECONNREFUSED|fetch failed|ENOTFOUND|network/i.test(msg))
    return 'Could not reach the provider — check your connection (or that Ollama is running).'
  return msg
}

async function detectModels(p: AiProvider): Promise<void> {
  detectState[p] = 'loading'
  detectMsg[p] = ''
  try {
    models[p] = await settings.listModels(p)
    detectState[p] = 'idle'
    if (!models[p].length) detectMsg[p] = 'No models returned for this provider.'
  } catch (e) {
    detectState[p] = 'fail'
    detectMsg[p] = humanizeAiError(e)
  }
}

const providers = computed(() => settings.providers)

async function saveKey(p: AiProvider): Promise<void> {
  const v = keyDraft[p]?.trim()
  if (!v) return
  await settings.setProviderKey(p, v)
  keyDraft[p] = ''
}
async function clearKey(p: AiProvider): Promise<void> {
  await settings.clearProviderKey(p)
}
async function saveModel(p: AiProvider): Promise<void> {
  if (modelDraft[p] !== undefined) await settings.setProviderConfig(p, { model: modelDraft[p] })
}
async function pickModel(p: AiProvider, m: string): Promise<void> {
  modelDraft[p] = m
  await saveModel(p)
}
async function saveUrl(p: AiProvider): Promise<void> {
  if (urlDraft[p] !== undefined) await settings.setProviderConfig(p, { baseUrl: urlDraft[p] })
}
async function makeActive(p: AiProvider): Promise<void> {
  await settings.setActiveProvider(p)
}
async function test(p: AiProvider): Promise<void> {
  testState[p] = 'testing'
  testMsg[p] = ''
  try {
    await settings.testProvider(p)
    testState[p] = 'ok'
    testMsg[p] = 'Connection OK'
  } catch (e) {
    testState[p] = 'fail'
    testMsg[p] = humanizeAiError(e)
  }
}

// Appearance
const scalePct = computed({
  get: () => Math.round(settings.appearance.fontScale * 100),
  set: (v: number) => void settings.setAppearance({ fontScale: v / 100 })
})
function setDensity(d: 'comfortable' | 'compact'): void {
  void settings.setAppearance({ density: d })
}
function setPageSize(n: number): void {
  void settings.setAppearance({ pageSize: n })
}

// Theme
const presetChoices = computed(() => presetsFor(theme.mode))
function presetStyle(p: ThemePreset): Record<string, string> {
  return {
    '--p-bg': p.colors.bg,
    '--p-surface': p.colors.surface,
    '--p-accent': p.colors.accent,
    '--p-text': p.colors.text
  }
}
const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'bg', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'text', label: 'Text' },
  { key: 'accent', label: 'Accent' },
  { key: 'danger', label: 'Danger' },
  { key: 'warn', label: 'Warning' },
  { key: 'ok', label: 'Success' }
]
function setColor(key: keyof ThemeColors, e: Event): void {
  void theme.setCustomColor(key, (e.target as HTMLInputElement).value)
}
function setMode(mode: ThemeMode): void {
  void theme.update({ mode })
}
function setUiFont(e: Event): void {
  void theme.update({ uiFont: (e.target as HTMLSelectElement).value })
}
function setCodeFont(e: Event): void {
  void theme.update({ codeFont: (e.target as HTMLSelectElement).value })
}
function setIconSet(iconSet: string): void {
  void theme.update({ iconSet })
}
function setIconWeight(iconWeight: IconWeight): void {
  void theme.update({ iconWeight })
}
function setSidebarLayout(sidebarLayout: SidebarLayout): void {
  void theme.update({ sidebarLayout })
}
const uiFontStack = computed(
  () => UI_FONTS.find((f) => f.id === theme.settings.uiFont)?.stack ?? UI_FONTS[0].stack
)
const codeFontStack = computed(
  () => CODE_FONTS.find((f) => f.id === theme.settings.codeFont)?.stack ?? CODE_FONTS[0].stack
)
const iconSetIds = Object.keys(ICON_SETS)
const PREVIEW_ICONS = ['database', 'table', 'search', 'plus', 'pencil', 'trash', 'refresh', 'sparkles', 'filter', 'chart']

// MCP server
const mcp = computed(() => settings.mcp)
const portDraft = ref<number | null>(null)
const tokenShown = ref(false)
const copied = ref('')

const mcpCommand = computed(() => {
  const m = mcp.value
  if (!m) return ''
  return (
    `claude mcp add --transport http datadock ` +
    `http://127.0.0.1:${m.port}/mcp ` +
    `--header "Authorization: Bearer ${m.token}"`
  )
})

async function toggleMcp(): Promise<void> {
  await settings.setMcpEnabled(!mcp.value?.enabled)
}
async function saveMcpPort(): Promise<void> {
  if (portDraft.value && portDraft.value !== mcp.value?.port) {
    await settings.setMcpConfig({ port: portDraft.value })
  }
  portDraft.value = null
}
async function toggleMcpWrites(): Promise<void> {
  await settings.setMcpConfig({ allowWrites: !mcp.value?.allowWrites })
}
async function regenMcpToken(): Promise<void> {
  await settings.regenerateMcpToken()
}
async function copy(text: string, what: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = what
    setTimeout(() => (copied.value = ''), 1500)
  } catch {
    /* clipboard unavailable */
  }
}

// SSH tunnel profiles
const sshProfiles = computed(() => settings.sshProfiles)

function blankSshDraft(): SshProfileInput {
  return { name: '', host: '', port: 22, user: '', authMethod: 'key', keyPath: '' }
}
const sshDraft = ref<SshProfileInput>(blankSshDraft())
const sshSaved = ref<SshProfileInput>(blankSshDraft())
const sshEditingId = ref<string | null>(null)
const sshEditingHasSecret = ref(false)
const sshSaving = ref(false)
const sshError = ref('')

function editSshProfile(p: SshProfile): void {
  sshEditingId.value = p.id
  sshEditingHasSecret.value = !!p.hasPassphrase || !!p.hasPassword
  sshDraft.value = {
    id: p.id,
    name: p.name,
    host: p.host,
    port: p.port ?? 22,
    user: p.user,
    authMethod: p.authMethod,
    keyPath: p.keyPath ?? ''
  }
  sshSaved.value = { ...sshDraft.value }
}
function newSshProfile(): void {
  sshEditingId.value = null
  sshEditingHasSecret.value = false
  sshDraft.value = blankSshDraft()
  sshSaved.value = blankSshDraft()
}
const sshDirty = computed(() =>
  (Object.keys(sshDraft.value) as (keyof SshProfileInput)[]).some(
    (k) => (sshDraft.value[k] ?? '') !== (sshSaved.value[k] ?? '')
  )
)
function cancelSshEdit(): void {
  newSshProfile()
}
async function pickSshKey(): Promise<void> {
  const path = await window.api.pickFile()
  if (path) sshDraft.value.keyPath = path
}
const canSaveSsh = computed(
  () => !!sshDraft.value.name.trim() && !!sshDraft.value.host.trim() && !!sshDraft.value.user.trim()
)
async function saveSshProfile(): Promise<void> {
  if (!canSaveSsh.value) return
  sshSaving.value = true
  sshError.value = ''
  try {
    await settings.saveSshProfile({ ...sshDraft.value, id: sshEditingId.value ?? undefined })
    newSshProfile()
  } catch (e) {
    sshError.value = e instanceof Error ? e.message : String(e)
  } finally {
    sshSaving.value = false
  }
}
async function deleteSshProfile(p: SshProfile): Promise<void> {
  sshError.value = ''
  try {
    await settings.deleteSshProfile(p.id)
    if (sshEditingId.value === p.id) newSshProfile()
  } catch (e) {
    sshError.value = e instanceof Error ? e.message : String(e)
  }
}
function setSshAuth(m: SshAuthMethod): void {
  sshDraft.value.authMethod = m
}

// Encrypted vault
const vault = useVault()
const ws = useWorkspace()
const vaultStatus = computed(() => vault.status)
const vaultMode = ref<'idle' | 'create' | 'open' | 'change'>('idle')
const VAULT_FORM = {
  create: { title: 'New vault', submit: 'Create vault', passphrase: 'Passphrase' },
  open: { title: 'Open vault', submit: 'Open vault', passphrase: 'Passphrase' },
  change: { title: 'Change passphrase', submit: 'Change passphrase', passphrase: 'New passphrase' }
}
const vaultForm = computed(() => (vaultMode.value === 'idle' ? null : VAULT_FORM[vaultMode.value]))
const vaultEditor = ref<HTMLFormElement | null>(null)
const vaultPath = ref('')
const vaultCurrentPass = ref('')
const vaultPass = ref('')
const vaultPass2 = ref('')
const vaultTouchId = ref(true)
const vaultBusy = ref(false)
const vaultError = ref('')
const vaultSuccess = ref('')
const AUTO_LOCK_CHOICES = [0, 5, 15, 30, 60, 240]

onMounted(() => void vault.refresh())

function fmtWhen(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString()
}

async function startVault(mode: 'create' | 'open' | 'change'): Promise<void> {
  clearVaultForm()
  const path = mode === 'change' ? vaultStatus.value?.path : await vault.pickLocation(mode)
  if (!path) return
  vaultPath.value = path
  vaultTouchId.value = !!vaultStatus.value?.touchIdAvailable
  vaultMode.value = mode
  await nextTick()
  vaultEditor.value?.scrollIntoView({ block: 'end' })
}
function clearVaultForm(): void {
  vaultCurrentPass.value = ''
  vaultPass.value = ''
  vaultPass2.value = ''
  vaultError.value = ''
  vaultSuccess.value = ''
}
function cancelVault(): void {
  vaultMode.value = 'idle'
  clearVaultForm()
}
const canSubmitVault = computed(() => {
  if (vaultBusy.value || !vaultPath.value || vaultPass.value.length < 8) return false
  if (vaultMode.value === 'open') return true
  if (vaultMode.value === 'change' && !vaultCurrentPass.value) return false
  return vaultPass.value === vaultPass2.value
})
async function submitVault(): Promise<void> {
  if (!canSubmitVault.value) return
  vaultBusy.value = true
  vaultError.value = ''
  try {
    if (vaultMode.value === 'change') {
      await vault.changePassphrase(vaultCurrentPass.value, vaultPass.value)
      cancelVault()
      vaultSuccess.value = 'Passphrase changed.'
      return
    }
    if (vaultMode.value === 'create') {
      await vault.create(vaultPath.value, vaultPass.value, vaultTouchId.value)
    } else {
      await vault.open(vaultPath.value, vaultPass.value, vaultTouchId.value)
    }
    cancelVault()
    await Promise.all([ws.load(), settings.load(), settings.loadMcp()])
  } catch (e) {
    vaultError.value = e instanceof Error ? e.message : String(e)
  } finally {
    vaultBusy.value = false
  }
}
async function toggleVaultTouchId(): Promise<void> {
  vaultError.value = ''
  try {
    await vault.setConfig({ touchId: !vaultStatus.value?.touchIdEnabled })
  } catch (e) {
    vaultError.value = e instanceof Error ? e.message : String(e)
  }
}
async function setAutoLock(e: Event): Promise<void> {
  await vault.setConfig({ autoLockMinutes: Number((e.target as HTMLSelectElement).value) })
}
function autoLockLabel(minutes: number): string {
  if (minutes === 0) return 'Never'
  if (minutes < 60) return `${minutes} min`
  return minutes === 60 ? '1 hour' : `${minutes / 60} hours`
}
async function lockNow(): Promise<void> {
  await vault.lock()
  emit('close')
}

// Closing. Fields that save on blur (model, URL, port) never count as unsaved.
const unsavedChanges = computed(() => {
  const found = providers.value
    .filter((p) => keyDraft[p.provider]?.trim())
    .map((p) => `${p.label} API key`)
  if (sshDirty.value) found.push('SSH profile')
  if (vaultCurrentPass.value || vaultPass.value || vaultPass2.value) found.push('Vault passphrase')
  return found
})
const busy = computed(() => vaultBusy.value || sshSaving.value)

async function requestClose(): Promise<void> {
  if (busy.value) return
  if (unsavedChanges.value.length) {
    const discard = await ui.confirmDialog({
      title: 'Discard unsaved changes?',
      message: `These changes have not been saved:\n\n${unsavedChanges.value.map((c) => `• ${c}`).join('\n')}`,
      confirmLabel: 'Discard changes',
      cancelLabel: 'Keep editing',
      danger: true
    })
    if (!discard) return
    // Let the confirmation unmount first so focus returns through both dialogs.
    await nextTick()
  } else {
    // Escape leaves the focused field without blurring it, which would skip its save.
    const focused = document.activeElement
    if (focused instanceof HTMLElement && dialog.value?.contains(focused)) focused.blur()
  }
  emit('close')
}

const NUDGE_MS = 900
const closeButton = ref<HTMLButtonElement>()
const nudging = ref(false)
let nudgeTimer: ReturnType<typeof setTimeout> | undefined

async function nudgeClose(): Promise<void> {
  clearTimeout(nudgeTimer)
  nudging.value = false
  await nextTick()
  // Reading layout restarts the animation when the backdrop is clicked repeatedly.
  void closeButton.value?.offsetWidth
  nudging.value = true
  nudgeTimer = setTimeout(() => (nudging.value = false), NUDGE_MS)
}
onBeforeUnmount(() => clearTimeout(nudgeTimer))
</script>

<template>
  <Teleport to="body">
    <div class="overlay" @mousedown.self.prevent="nudgeClose">
      <div ref="dialog" class="settings" role="dialog" aria-modal="true" aria-label="Settings" tabindex="-1">
        <nav class="nav" aria-label="Settings sections">
          <div class="nav-title">Settings</div>
          <button data-autofocus :class="{ on: section === 'ai' }" :aria-current="section === 'ai' ? 'page' : undefined" @click="section = 'ai'"><Icon name="sparkles" :size="13" /> AI Providers</button>
          <button :class="{ on: section === 'appearance' }" :aria-current="section === 'appearance' ? 'page' : undefined" @click="section = 'appearance'"><Icon name="palette" :size="13" /> Appearance</button>
          <button :class="{ on: section === 'ssh' }" :aria-current="section === 'ssh' ? 'page' : undefined" @click="section = 'ssh'"><Icon name="lock" :size="13" /> SSH Tunnels</button>
          <button :class="{ on: section === 'mcp' }" :aria-current="section === 'mcp' ? 'page' : undefined" @click="section = 'mcp'"><Icon name="bolt" :size="13" /> MCP Server</button>
          <button :class="{ on: section === 'vault' }" :aria-current="section === 'vault' ? 'page' : undefined" @click="section = 'vault'"><Icon name="folder" :size="13" /> Vault</button>
          <button :class="{ on: section === 'about' }" :aria-current="section === 'about' ? 'page' : undefined" @click="section = 'about'"><Icon name="info" :size="13" /> About</button>
          <div class="nav-spacer" />
          <button ref="closeButton" class="close-x" :class="{ nudge: nudging }" :disabled="busy" @click="requestClose">Close <Icon name="x" :size="12" /></button>
        </nav>

        <div class="panel">
          <!-- AI providers -->
          <section v-if="section === 'ai'">
            <h2>AI Providers</h2>
            <p class="lead">
              Pick the provider that powers the AI assistant and data chat. Keys are encrypted with
              your OS keychain and never leave this machine except to call the provider you choose.
            </p>

            <div v-for="p in providers" :key="p.provider" class="provider" :class="{ active: p.provider === settings.activeProvider }">
              <div class="prov-head">
                <label class="radio">
                  <input
                    type="radio"
                    :checked="p.provider === settings.activeProvider"
                    @change="makeActive(p.provider)"
                  />
                  <span class="prov-name">{{ p.label }}</span>
                </label>
                <span v-if="p.provider === settings.activeProvider" class="badge-active">Active</span>
                <span v-if="p.provider === 'claude-code'" class="badge-local">uses your Claude login</span>
                <span v-else-if="!p.needsKey" class="badge-local">no key needed</span>
                <span v-else-if="p.hasKey" class="badge-set">key set</span>
              </div>

              <div class="prov-body">
                <div class="row" v-if="p.needsKey">
                  <label :for="`${uid}-${p.provider}-api-key`">API key</label>
                  <div class="row-inputs">
                    <input :id="`${uid}-${p.provider}-api-key`"
                      class="input"
                      type="password"
                      v-model="keyDraft[p.provider]"
                      :placeholder="p.hasKey ? '•••••••• (stored)' : 'paste key…'"
                      @keydown.enter="saveKey(p.provider)"
                    />
                    <button class="btn" :disabled="!keyDraft[p.provider]?.trim()" @click="saveKey(p.provider)">Save</button>
                    <button v-if="p.hasKey" class="btn btn-ghost" @click="clearKey(p.provider)">Remove</button>
                  </div>
                </div>

                <p v-if="p.provider === 'claude-code'" class="hint-models">
                  Runs the local <code>claude</code> CLI, so requests count against your Claude Pro/Max
                  subscription instead of API credits. Run <code>claude</code> once in a terminal to log in.
                  The CLI gets no tools — DataDock runs any SQL it asks for, read-only.
                </p>

                <div class="row" v-if="p.provider === 'claude-code'">
                  <label :for="`${uid}-${p.provider}-cli-path`">CLI path</label>
                  <div class="row-inputs">
                    <input :id="`${uid}-${p.provider}-cli-path`"
                      class="input"
                      :value="urlDraft[p.provider] ?? p.baseUrl"
                      @input="urlDraft[p.provider] = ($event.target as HTMLInputElement).value"
                      placeholder="auto-detect (e.g. ~/.local/bin/claude)"
                      @blur="saveUrl(p.provider)"
                    />
                  </div>
                </div>

                <div class="row" v-if="p.provider === 'ollama'">
                  <label :for="`${uid}-${p.provider}-server-url`">Server URL</label>
                  <div class="row-inputs">
                    <input :id="`${uid}-${p.provider}-server-url`"
                      class="input"
                      :value="urlDraft[p.provider] ?? p.baseUrl"
                      @input="urlDraft[p.provider] = ($event.target as HTMLInputElement).value"
                      placeholder="http://localhost:11434"
                      @blur="saveUrl(p.provider)"
                    />
                  </div>
                </div>

                <div class="row">
                  <label :for="`${uid}-${p.provider}-model`">Model</label>
                  <div class="row-inputs">
                    <!-- A <select> rather than a <datalist>: datalists filter by the typed
                         value, so a saved "sonnet" would hide every other model. -->
                    <select
                      aria-label="Detected models"
                      v-if="(models[p.provider]?.length ?? 0) > 0"
                      class="input"
                      :value="modelDraft[p.provider] ?? p.model"
                      @change="pickModel(p.provider, ($event.target as HTMLSelectElement).value)"
                    >
                      <option v-if="!models[p.provider].includes(modelDraft[p.provider] ?? p.model)" :value="modelDraft[p.provider] ?? p.model">
                        {{ modelDraft[p.provider] ?? p.model }} (custom)
                      </option>
                      <option v-for="m in models[p.provider]" :key="m" :value="m">{{ m }}</option>
                    </select>
                    <input
                      :id="`${uid}-${p.provider}-model`"
                      class="input"
                      :value="modelDraft[p.provider] ?? p.model"
                      @input="modelDraft[p.provider] = ($event.target as HTMLInputElement).value"
                      @change="saveModel(p.provider)"
                      :placeholder="p.defaultModel"
                      :title="(models[p.provider]?.length ?? 0) > 0 ? 'Or type any model id' : undefined"
                      @blur="saveModel(p.provider)"
                    />
                    <button
                      class="btn"
                      @click="detectModels(p.provider)"
                      :disabled="detectState[p.provider] === 'loading'"
                      title="Fetch the models this provider currently offers"
                    >
                      {{ detectState[p.provider] === 'loading' ? 'Detecting…' : 'Detect' }}
                    </button>
                    <button class="btn" @click="test(p.provider)" :disabled="testState[p.provider] === 'testing'">
                      {{ testState[p.provider] === 'testing' ? 'Testing…' : 'Test' }}
                    </button>
                  </div>
                  <p v-if="(models[p.provider]?.length ?? 0) > 0" class="hint-models">
                    {{ models[p.provider].length }} models detected — pick one from the list, or type any model id.
                  </p>
                  <p v-else-if="detectState[p.provider] === 'fail'" class="test fail">{{ detectMsg[p.provider] }}</p>
                </div>

                <p
                  v-if="testState[p.provider] && testState[p.provider] !== 'idle' && testState[p.provider] !== 'testing'"
                  class="test"
                  :class="testState[p.provider]"
                >{{ testMsg[p.provider] }}</p>
              </div>
            </div>
          </section>

          <!-- Appearance -->
          <section v-else-if="section === 'appearance'">
            <h2>Appearance</h2>
            <p class="lead">Colours, fonts and icons. Everything applies instantly.</p>

            <div class="setting">
              <div class="setting-label">
                <span>Mode</span>
                <small>Follow the system, or pin dark or light.</small>
              </div>
              <div class="setting-control">
                <div class="seg">
                  <button :class="{ on: theme.settings.mode === 'dark' }" @click="setMode('dark')">Dark</button>
                  <button :class="{ on: theme.settings.mode === 'light' }" @click="setMode('light')">Light</button>
                  <button :class="{ on: theme.settings.mode === 'system' }" @click="setMode('system')">System</button>
                </div>
              </div>
            </div>

            <div class="setting col">
              <div class="setting-label">
                <span>{{ theme.mode === 'dark' ? 'Dark' : 'Light' }} theme</span>
                <small>Used while in {{ theme.mode }} mode. Switch mode above to pick the other one.</small>
              </div>
              <div class="preset-grid">
                <button
                  v-for="p in presetChoices"
                  :key="p.id"
                  class="preset"
                  :class="{ on: theme.activePresetId === p.id }"
                  :style="presetStyle(p)"
                  @click="theme.selectPreset(p.id)"
                >
                  <span class="preset-art">
                    <i class="art-side" />
                    <i class="art-bar" />
                    <i class="art-dot" />
                  </span>
                  <span class="preset-name">{{ p.label }}</span>
                </button>
                <button
                  class="preset custom"
                  :class="{ on: theme.isCustom }"
                  :style="theme.isCustom ? presetStyle(theme.preset) : undefined"
                  @click="theme.isCustom || theme.customize()"
                >
                  <span class="preset-art">
                    <Icon name="palette" :size="18" />
                  </span>
                  <span class="preset-name">Custom</span>
                </button>
              </div>

              <div v-if="theme.isCustom && theme.customColors" class="custom-colors">
                <label v-for="f in COLOR_FIELDS" :key="f.key" class="color-field">
                  <input type="color" :value="theme.customColors[f.key]" @input="setColor(f.key, $event)" />
                  <span class="color-name">{{ f.label }}</span>
                  <code>{{ theme.customColors[f.key] }}</code>
                </label>
                <p class="hint-models">Surfaces, borders and text tiers are derived from these seven colours.</p>
              </div>
            </div>

            <div class="setting">
              <div class="setting-label">
                <span>Interface font</span>
                <small :style="{ fontFamily: uiFontStack, fontSize: '13px', color: 'var(--text-dim)' }">
                  The quick brown fox jumps over the lazy dog
                </small>
              </div>
              <div class="setting-control">
                <select class="select" :value="theme.settings.uiFont" aria-label="Interface font" @change="setUiFont">
                  <option v-for="f in UI_FONTS" :key="f.id" :value="f.id">{{ f.label }}</option>
                </select>
              </div>
            </div>

            <div class="setting">
              <div class="setting-label">
                <span>Code font</span>
                <small :style="{ fontFamily: codeFontStack, fontSize: '12.5px', color: 'var(--text-dim)' }">
                  SELECT id, name FROM users WHERE id = 0;
                </small>
              </div>
              <div class="setting-control">
                <select class="select" :value="theme.settings.codeFont" aria-label="Code font" @change="setCodeFont">
                  <option v-for="f in CODE_FONTS" :key="f.id" :value="f.id">{{ f.label }}</option>
                </select>
              </div>
            </div>

            <div class="setting col">
              <div class="setting-label">
                <span>Icons</span>
                <small>The icon set used throughout the app.</small>
              </div>
              <div class="icon-sets">
                <button
                  v-for="id in iconSetIds"
                  :key="id"
                  class="icon-set"
                  :class="{ on: theme.settings.iconSet === id }"
                  @click="setIconSet(id)"
                >
                  <span class="icon-row">
                    <Icon v-for="n in PREVIEW_ICONS" :key="n" :name="n" :set="id" :weight="theme.settings.iconWeight" :size="15" />
                  </span>
                  <span class="preset-name">{{ ICON_SETS[id].label }}</span>
                </button>
              </div>
            </div>

            <div class="setting">
              <div class="setting-label">
                <span>Icon weight</span>
                <small v-if="iconSetSupportsWeight(theme.settings.iconSet)">Stroke thickness of the icons.</small>
                <small v-else>{{ ICON_SETS[theme.settings.iconSet]?.label }} comes in one weight.</small>
              </div>
              <div class="setting-control">
                <div class="seg" :class="{ disabled: !iconSetSupportsWeight(theme.settings.iconSet) }">
                  <button
                    v-for="w in ICON_WEIGHTS"
                    :key="w.id"
                    :class="{ on: theme.settings.iconWeight === w.id }"
                    :disabled="!iconSetSupportsWeight(theme.settings.iconSet)"
                    @click="setIconWeight(w.id)"
                  >
                    {{ w.label }}
                  </button>
                </div>
              </div>
            </div>

            <div class="setting col">
              <div class="setting-label">
                <span>Sidebar layout</span>
                <small>How projects, environments and connections are listed.</small>
              </div>
              <div class="layout-grid">
                <button class="layout-card" :class="{ on: theme.settings.sidebarLayout === 'comfortable' }" @click="setSidebarLayout('comfortable')">
                  <span class="layout-art comfortable">
                    <i class="la-row head" />
                    <i class="la-row w60" />
                    <i class="la-row w50 in1" />
                    <i class="la-row w55 in2 on" />
                    <i class="la-row w45 in2" />
                  </span>
                  <span class="preset-name">Comfortable</span>
                  <small>Rounded rows with roomy spacing.</small>
                </button>
                <button class="layout-card" :class="{ on: theme.settings.sidebarLayout === 'explorer' }" @click="setSidebarLayout('explorer')">
                  <span class="layout-art explorer">
                    <i class="la-row head" />
                    <i class="la-row w60" />
                    <i class="la-row w50 in1" />
                    <i class="la-row w55 in2 on" />
                    <i class="la-row w45 in2" />
                    <i class="la-row w40 in2" />
                    <i class="la-row w50 in1" />
                  </span>
                  <span class="preset-name">Explorer</span>
                  <small>Dense flat tree with indent guides, like a file explorer.</small>
                </button>
              </div>
            </div>

            <div class="setting">
              <div class="setting-label">
                <span>Interface scale</span>
                <small>Zoom the whole UI in or out.</small>
              </div>
              <div class="setting-control range">
                <input aria-label="Interface scale" type="range" min="80" max="150" step="5" v-model.number="scalePct" />
                <span class="val">{{ scalePct }}%</span>
              </div>
            </div>

            <div class="setting">
              <div class="setting-label">
                <span>Row density</span>
                <small>Compact fits more rows on screen.</small>
              </div>
              <div class="setting-control">
                <div class="seg">
                  <button :class="{ on: settings.appearance.density === 'comfortable' }" @click="setDensity('comfortable')">Comfortable</button>
                  <button :class="{ on: settings.appearance.density === 'compact' }" @click="setDensity('compact')">Compact</button>
                </div>
              </div>
            </div>

            <div class="setting">
              <div class="setting-label">
                <span>Default page size</span>
                <small>Rows loaded per page in table view.</small>
              </div>
              <div class="setting-control">
                <select aria-label="Rows per page" class="select" :value="settings.appearance.pageSize" @change="setPageSize(Number(($event.target as HTMLSelectElement).value))">
                  <option :value="100">100</option>
                  <option :value="200">200</option>
                  <option :value="500">500</option>
                  <option :value="1000">1000</option>
                </select>
              </div>
            </div>
          </section>

          <!-- SSH tunnel profiles -->
          <section v-else-if="section === 'ssh'">
            <h2>SSH Tunnels</h2>
            <p class="lead">
              Save reusable SSH connections — host, user and key — once, then pick one from a
              dropdown when creating a database connection. Passphrases and passwords are encrypted
              with your OS keychain and never leave this machine.
            </p>

            <div class="ssh-list" v-if="sshProfiles.length">
              <div
                v-for="p in sshProfiles"
                :key="p.id"
                class="ssh-item"
                :class="{ editing: sshEditingId === p.id }"
              >
                <div class="ssh-item-main">
                  <span class="ssh-item-name">{{ p.name }}</span>
                  <span class="ssh-item-detail">
                    {{ p.user }}@{{ p.host }}<span v-if="p.port && p.port !== 22">:{{ p.port }}</span>
                    · {{ p.authMethod === 'key' ? 'private key' : p.authMethod === 'password' ? 'password' : 'agent' }}
                  </span>
                </div>
                <div class="ssh-item-actions">
                  <button class="btn btn-ghost" @click="editSshProfile(p)">Edit</button>
                  <button class="btn btn-ghost danger" @click="deleteSshProfile(p)">Delete</button>
                </div>
              </div>
            </div>
            <p v-else class="empty-hint">No SSH profiles yet — add one below.</p>

            <div class="ssh-editor">
              <h3>{{ sshEditingId ? 'Edit profile' : 'New profile' }}</h3>
              <div class="form-grid">
                <div class="field span2">
                  <label :for="`${uid}-name`">Name</label>
                  <input :id="`${uid}-name`" class="input" v-model="sshDraft.name" placeholder="Production bastion" />
                </div>
                <div class="field span2-host">
                  <label :for="`${uid}-ssh-host`">SSH host</label>
                  <input :id="`${uid}-ssh-host`" class="input" v-model="sshDraft.host" placeholder="bastion.example.com" />
                </div>
                <div class="field">
                  <label :for="`${uid}-port`">Port</label>
                  <input :id="`${uid}-port`" class="input" type="number" v-model.number="sshDraft.port" />
                </div>
                <div class="field">
                  <label :for="`${uid}-user`">User</label>
                  <input :id="`${uid}-user`" class="input" v-model="sshDraft.user" placeholder="ubuntu" />
                </div>
                <div class="field">
                  <label>Authentication</label>
                  <div class="seg">
                    <button :class="{ on: sshDraft.authMethod === 'key' }" @click="setSshAuth('key')">Key</button>
                    <button :class="{ on: sshDraft.authMethod === 'password' }" @click="setSshAuth('password')">Password</button>
                    <button :class="{ on: sshDraft.authMethod === 'agent' }" @click="setSshAuth('agent')">Agent</button>
                  </div>
                </div>

                <template v-if="sshDraft.authMethod === 'key'">
                  <div class="field span2">
                    <label :for="`${uid}-private-key-file`">Private key file</label>
                    <div class="key-row">
                      <input :id="`${uid}-private-key-file`" class="input" v-model="sshDraft.keyPath" placeholder="~/.ssh/id_ed25519" />
                      <button class="btn" type="button" @click="pickSshKey">Browse…</button>
                    </div>
                  </div>
                  <div class="field span2">
                    <label :for="`${uid}-key-passphrase`">Key passphrase</label>
                    <input :id="`${uid}-key-passphrase`"
                      class="input"
                      type="password"
                      v-model="sshDraft.passphrase"
                      autocomplete="new-password"
                      :placeholder="sshEditingHasSecret ? '•••••• (unchanged)' : 'optional'"
                    />
                  </div>
                </template>

                <div v-else-if="sshDraft.authMethod === 'password'" class="field span2">
                  <label :for="`${uid}-ssh-password`">SSH password</label>
                  <input :id="`${uid}-ssh-password`"
                    class="input"
                    type="password"
                    v-model="sshDraft.password"
                    autocomplete="new-password"
                    :placeholder="sshEditingHasSecret ? '•••••• (unchanged)' : ''"
                  />
                </div>

                <p v-else class="ssh-note span2">Uses your running SSH agent (SSH_AUTH_SOCK).</p>
              </div>

              <div class="ssh-editor-actions">
                <button class="btn btn-primary" :disabled="!canSaveSsh || sshSaving" @click="saveSshProfile">
                  {{ sshEditingId ? 'Save changes' : 'Add profile' }}
                </button>
                <button v-if="sshEditingId" class="btn btn-ghost" @click="cancelSshEdit">Cancel</button>
              </div>
              <p v-if="sshError" class="ssh-err" role="alert">{{ sshError }}</p>
            </div>
          </section>

          <!-- MCP server -->
          <section v-else-if="section === 'mcp'">
            <h2>MCP Server</h2>
            <p class="lead">
              Let an external AI agent (like Claude Code) discover and query your databases through
              the <strong>Model Context Protocol</strong>. The server runs locally on
              <code>127.0.0.1</code> only and requires the token below on every request. It's
              <strong>off by default</strong> — the switch is a hard kill-switch that fully closes
              the port.
            </p>

            <div class="setting">
              <div class="setting-label">
                <span>Enable MCP access</span>
                <small>Master switch. When off, no MCP communication is possible at all.</small>
              </div>
              <div class="setting-control">
                <button
                  aria-label="MCP server" class="toggle"
                  :class="{ on: mcp?.enabled }"
                  role="switch"
                  :aria-checked="!!mcp?.enabled"
                  @click="toggleMcp"
                >
                  <span class="knob" />
                </button>
              </div>
            </div>

            <p v-if="mcp?.enabled" class="status" :class="{ ok: mcp?.running, bad: !mcp?.running }">
              <template v-if="mcp?.running"><span class="status-dot" /> Listening on http://127.0.0.1:{{ mcp?.port }}/mcp</template>
              <template v-else><span class="status-dot" /> Not running{{ mcp?.error ? ` — ${mcp.error}` : '' }}</template>
            </p>

            <template v-if="mcp?.enabled">
              <div class="setting">
                <div class="setting-label">
                  <span>Port</span>
                  <small>Loopback TCP port for the MCP endpoint.</small>
                </div>
                <div class="setting-control">
                  <input
                    aria-label="MCP port"
                    class="input port"
                    type="number"
                    :value="portDraft ?? mcp?.port"
                    @input="portDraft = Number(($event.target as HTMLInputElement).value)"
                    @blur="saveMcpPort"
                    @keydown.enter="saveMcpPort"
                  />
                </div>
              </div>

              <div class="setting">
                <div class="setting-label">
                  <span>Allow writes</span>
                  <small>Off = read-only (SELECT/SHOW/EXPLAIN). Read-only connections are never written; production only when the connection allows MCP writes.</small>
                </div>
                <div class="setting-control">
                  <button
                    aria-label="Allow writes over MCP" class="toggle"
                    :class="{ on: mcp?.allowWrites, warn: mcp?.allowWrites }"
                    role="switch"
                    :aria-checked="!!mcp?.allowWrites"
                    @click="toggleMcpWrites"
                  >
                    <span class="knob" />
                  </button>
                </div>
              </div>

              <div class="row mcp-field">
                <label :for="`${uid}-access-token`">Access token</label>
                <div class="row-inputs">
                  <input :id="`${uid}-access-token`" class="input mono" :type="tokenShown ? 'text' : 'password'" :value="mcp?.token" readonly />
                  <button class="btn btn-ghost" @click="tokenShown = !tokenShown">{{ tokenShown ? 'Hide' : 'Show' }}</button>
                  <button class="btn" @click="copy(mcp?.token ?? '', 'token')">{{ copied === 'token' ? 'Copied!' : 'Copy' }}</button>
                  <button class="btn btn-ghost" @click="regenMcpToken">Regenerate</button>
                </div>
              </div>

              <div class="row mcp-field">
                <span class="field-title">Connect Claude Code</span>
                <p class="hint">Run this once in your project, then the agent can use the DataDock tools:</p>
                <div class="cmd">
                  <code>{{ mcpCommand }}</code>
                  <button class="btn" @click="copy(mcpCommand, 'cmd')">{{ copied === 'cmd' ? 'Copied!' : 'Copy' }}</button>
                </div>
                <p class="hint">
                  Tools exposed: <code>list_connections</code>, <code>list_tables</code>,
                  <code>describe_table</code>, <code>run_query</code>. A connection can be hidden from
                  MCP via “Disable discovery from MCP” in its connection settings.
                </p>
              </div>
            </template>
          </section>

          <!-- Encrypted vault -->
          <section v-else-if="section === 'vault'">
            <h2>Vault</h2>
            <p class="lead">
              Keep your connections, SSH profiles and AI keys in <strong>one encrypted file</strong>
              (AES-256-GCM, key derived from your passphrase) instead of plain JSON. Put it in a
              synced folder such as Proton Drive and open the same vault on another Mac with
              nothing but the passphrase. Touch ID is a per-Mac shortcut on top; the passphrase
              always works.
            </p>

            <template v-if="vaultStatus?.configured">
              <div class="vault-box">
                <div class="vault-box-main">
                  <Icon :name="vaultStatus.unlocked ? 'unlock' : 'lock'" :size="15" />
                  <div>
                    <div class="vault-path" :title="vaultStatus.path">{{ vaultStatus.path }}</div>
                    <small v-if="vaultStatus.revision">
                      Revision {{ vaultStatus.revision }}
                      <template v-if="vaultStatus.updatedAt"> · written {{ fmtWhen(vaultStatus.updatedAt) }}</template>
                    </small>
                    <small v-if="!vaultStatus.fileExists" class="vault-missing">File not found — is the synced folder mounted?</small>
                  </div>
                </div>
                <button class="btn btn-ghost" @click="lockNow">Lock now</button>
              </div>

              <div v-if="vaultStatus.touchIdAvailable" class="setting">
                <div class="setting-label">
                  <span>Unlock with Touch ID on this Mac</span>
                  <small>Stores the vault key in this Mac's keychain, released after a fingerprint. Other Macs still need the passphrase.</small>
                </div>
                <div class="setting-control">
                  <button
                    aria-label="Unlock with Touch ID" class="toggle"
                    :class="{ on: vaultStatus.touchIdEnabled }"
                    role="switch"
                    :aria-checked="vaultStatus.touchIdEnabled"
                    @click="toggleVaultTouchId"
                  >
                    <span class="knob" />
                  </button>
                </div>
              </div>

              <div class="setting">
                <div class="setting-label">
                  <span>Auto-lock when idle</span>
                  <small>The vault also locks when the Mac sleeps or its screen locks. Locking closes every database connection.</small>
                </div>
                <div class="setting-control">
                  <select aria-label="Auto-lock after" class="input" :value="vaultStatus.autoLockMinutes" @change="setAutoLock">
                    <option v-for="m in AUTO_LOCK_CHOICES" :key="m" :value="m">{{ autoLockLabel(m) }}</option>
                  </select>
                </div>
              </div>

              <div class="vault-actions">
                <button class="btn" :disabled="vaultMode !== 'idle' || !vaultStatus.fileExists" @click="startVault('change')">Change passphrase…</button>
                <button class="btn btn-ghost" :disabled="vaultMode !== 'idle'" @click="startVault('open')">Switch to another vault…</button>
              </div>
            </template>

            <template v-else>
              <div class="vault-actions">
                <button class="btn btn-primary" :disabled="vaultMode !== 'idle'" @click="startVault('create')">Create vault…</button>
                <button class="btn" :disabled="vaultMode !== 'idle'" @click="startVault('open')">Open existing vault…</button>
              </div>
              <p class="hint">
                <strong>Create</strong> moves everything stored on this Mac into the new file and deletes
                the plaintext <code>datadock.json</code>. <strong>Open existing</strong> is for a second
                Mac: the vault's contents replace what is stored locally.
              </p>
            </template>

            <form v-if="vaultForm" ref="vaultEditor" class="vault-editor" @submit.prevent="submitVault">
              <h3>{{ vaultForm.title }}</h3>
              <div class="vault-path mono" :title="vaultPath">{{ vaultPath }}</div>
              <div class="form-grid">
                <div v-if="vaultMode === 'change'" class="field span2">
                  <label :for="`${uid}-current-passphrase`">Current passphrase</label>
                  <input :id="`${uid}-current-passphrase`"
                    class="input"
                    type="password"
                    v-model="vaultCurrentPass"
                    autocomplete="current-password"
                    autofocus
                  />
                </div>
                <div class="field span2">
                  <label :for="`${uid}-passphrase`">{{ vaultForm.passphrase }}</label>
                  <input :id="`${uid}-passphrase`"
                    class="input"
                    type="password"
                    v-model="vaultPass"
                    autocomplete="new-password"
                    placeholder="at least 8 characters"
                    :autofocus="vaultMode !== 'change'"
                  />
                </div>
                <div v-if="vaultMode !== 'open'" class="field span2">
                  <label :for="`${uid}-repeat-passphrase`">Repeat {{ vaultForm.passphrase.toLowerCase() }}</label>
                  <input :id="`${uid}-repeat-passphrase`" class="input" type="password" v-model="vaultPass2" autocomplete="new-password" />
                </div>
                <label v-if="vaultMode !== 'change' && vaultStatus?.touchIdAvailable" class="check span2">
                  <input type="checkbox" v-model="vaultTouchId" />
                  Unlock with Touch ID on this Mac
                </label>
              </div>
              <p v-if="vaultMode !== 'open'" class="ssh-note">
                There is no recovery: a forgotten passphrase means the vault cannot be opened anywhere.
                <template v-if="vaultMode === 'change'">
                  Other Macs will ask for the new passphrase. Older copies of the file, such as your cloud
                  folder's version history, still open with the old one.
                </template>
              </p>
              <div class="ssh-editor-actions">
                <button class="btn btn-primary" type="submit" :disabled="!canSubmitVault">
                  {{ vaultBusy ? 'Working…' : vaultForm.submit }}
                </button>
                <button class="btn btn-ghost" type="button" :disabled="vaultBusy" @click="cancelVault">Cancel</button>
              </div>
            </form>
            <p v-if="vaultError" class="ssh-err" role="alert">{{ vaultError }}</p>
            <p v-if="vaultSuccess" class="vault-success" role="status">{{ vaultSuccess }}</p>
          </section>

          <!-- About -->
          <section v-else class="about">
            <img :src="deviumLogo" alt="Devium" class="dev-logo" />
            <h2>DataDock</h2>
            <p class="ver">Version {{ appVersion }}</p>
            <p class="tag">Built with a smile for everybody.</p>
            <p class="by">
              A free product by <a href="https://devium.be/" target="_blank" rel="noreferrer">Devium</a> —
              made with care, given away for nothing.
            </p>
            <a class="btn btn-primary" href="https://devium.be/" target="_blank" rel="noreferrer">Visit devium.be</a>
            <p class="legal">© {{ new Date().getFullYear() }} Devium · MIT licensed</p>
          </section>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: var(--scrim);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  animation: settings-fade var(--dur-2) ease;
}
.settings {
  width: 760px;
  max-width: 94vw;
  height: 560px;
  max-height: 90vh;
  display: flex;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  box-shadow: var(--shadow-modal);
  overflow: hidden;
  animation: settings-rise var(--dur-3) var(--ease-out);
}
@keyframes settings-fade {
  from {
    opacity: 0;
  }
}
@keyframes settings-rise {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.97);
  }
}
.nav {
  width: 188px;
  flex: none;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border);
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.nav-title {
  font-size: var(--fs-xs);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-faint);
  padding: 4px 10px 10px;
}
.nav button {
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  font-size: var(--fs-base);
  color: var(--text-dim);
  transition: background var(--dur-1), color var(--dur-1);
}
.nav button:hover {
  background: var(--bg-hover);
  color: var(--text);
}
.nav button.on {
  background: var(--bg-active);
  color: var(--text);
}
.nav-spacer {
  flex: 1;
}
.close-x {
  color: var(--text-faint);
  font-size: var(--fs-sm);
}
.nav button.close-x.nudge {
  background: var(--accent-soft);
  color: var(--accent-text);
  animation: close-nudge 0.36s var(--ease-out);
}
@keyframes close-nudge {
  20% {
    transform: translateX(-5px);
  }
  45% {
    transform: translateX(4px);
  }
  70% {
    transform: translateX(-2px);
  }
}
.panel {
  flex: 1;
  overflow-y: auto;
  padding: 24px 26px;
}
h2 {
  font-size: var(--fs-md);
  font-weight: 600;
  margin-bottom: 6px;
}
.lead {
  color: var(--text-dim);
  font-size: var(--fs-base);
  line-height: 1.5;
  margin-bottom: 18px;
}
.provider {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 14px;
  margin-bottom: 12px;
  background: var(--bg-elevated);
}
.provider.active {
  border-color: var(--accent);
}
.prov-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.radio {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.prov-name {
  font-weight: 600;
  font-size: var(--fs-base);
}
.badge-active,
.badge-set,
.badge-local {
  font-size: var(--fs-xs);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 2px 8px;
  border-radius: 999px;
}
.badge-active {
  background: var(--accent-soft);
  color: var(--accent-text);
}
.badge-set {
  background: var(--ok-soft);
  color: var(--ok-text);
}
.badge-local {
  background: var(--bg-active);
  color: var(--text);
}
.prov-body {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.row > label {
  font-size: var(--fs-sm);
  color: var(--text-dim);
}
.row-inputs {
  display: flex;
  gap: 7px;
}
.row-inputs .input {
  flex: 1;
}
.test {
  font-size: var(--fs-sm);
  margin-top: 2px;
}
.test.ok {
  color: var(--ok-text);
}
.test.fail {
  color: var(--danger-text);
}
.hint-models {
  font-size: var(--fs-sm);
  margin-top: 4px;
  color: var(--text-dim);
}
.setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--border);
}
.setting-label span {
  font-size: var(--fs-base);
  display: block;
}
.setting-label small {
  font-size: var(--fs-sm);
  color: var(--text-faint);
}
.setting-control.range {
  display: flex;
  align-items: center;
  gap: 10px;
}
.setting-control .val {
  font-family: var(--mono);
  font-size: var(--fs-sm);
  color: var(--text-dim);
  width: 42px;
  text-align: right;
}
.seg {
  display: inline-flex;
  padding: 2px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  border-radius: 999px;
}
.seg button {
  padding: 5px 14px;
  font-size: var(--fs-sm);
  border-radius: 999px;
  color: var(--text-dim);
}
.seg button.on {
  background: var(--bg-active);
  color: var(--accent-text);
}
.seg.disabled {
  opacity: 0.45;
}
.seg button:disabled {
  cursor: default;
}

/* Theme pickers */
.setting.col {
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
}
.preset-grid,
.icon-sets {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.preset,
.icon-set {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 8px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  text-align: left;
  transition: border-color var(--dur-1), box-shadow var(--dur-1), transform var(--dur-1) var(--ease-out);
}
.preset:hover,
.icon-set:hover {
  border-color: var(--accent-ring);
}
.preset.on,
.icon-set.on {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.preset-art {
  position: relative;
  display: block;
  height: 44px;
  border-radius: 5px;
  background: var(--p-bg, var(--bg-app));
  border: 1px solid var(--border-soft);
  overflow: hidden;
}
.preset-art .art-side {
  position: absolute;
  inset: 0 auto 0 0;
  width: 30%;
  background: var(--p-surface, var(--bg-panel));
  border-right: 1px solid var(--border-soft);
}
.preset-art .art-bar {
  position: absolute;
  left: 40%;
  right: 12%;
  top: 11px;
  height: 5px;
  border-radius: 3px;
  background: var(--p-text, var(--text));
  opacity: 0.55;
}
.preset-art .art-dot {
  position: absolute;
  left: 40%;
  bottom: 9px;
  width: 26%;
  height: 7px;
  border-radius: 4px;
  background: var(--p-accent, var(--accent));
}
.preset.custom .preset-art {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--p-accent, var(--text-dim));
}
.preset-name {
  font-size: var(--fs-sm);
  color: var(--text);
}
.custom-colors {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px 14px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
}
.custom-colors .hint-models {
  grid-column: 1 / -1;
  margin-top: 4px;
}
.color-field {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: var(--fs-base);
  cursor: pointer;
}
.color-field input[type='color'] {
  width: 28px;
  height: 22px;
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  background: none;
  cursor: pointer;
}
.color-field input[type='color']::-webkit-color-swatch-wrapper {
  padding: 2px;
}
.color-field input[type='color']::-webkit-color-swatch {
  border: none;
  border-radius: 3px;
}
.color-field .color-name {
  flex: 1;
}
.color-field code {
  font-family: var(--mono);
  font-size: var(--fs-xs);
  color: var(--text-faint);
}
.icon-sets {
  grid-template-columns: repeat(3, 1fr);
}
.layout-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.layout-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  text-align: left;
  transition: border-color var(--dur-1), box-shadow var(--dur-1);
}
.layout-card:hover {
  border-color: var(--accent-ring);
}
.layout-card.on {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.layout-card small {
  font-size: var(--fs-sm);
  color: var(--text-faint);
}
.layout-art {
  display: flex;
  flex-direction: column;
  height: 72px;
  padding: 7px 8px;
  border-radius: 5px;
  background: var(--bg-app);
  border: 1px solid var(--border-soft);
  overflow: hidden;
}
.layout-art.comfortable {
  gap: 5px;
}
.layout-art.explorer {
  gap: 3px;
}
.la-row {
  display: block;
  height: 7px;
  border-radius: 4px;
  background: var(--text);
  opacity: 0.22;
}
.layout-art.explorer .la-row {
  height: 5px;
  border-radius: 1px;
}
.la-row.head {
  width: 35%;
  opacity: 0.45;
}
.la-row.w60 { width: 60%; }
.la-row.w55 { width: 55%; }
.la-row.w50 { width: 50%; }
.la-row.w45 { width: 45%; }
.la-row.w40 { width: 40%; }
.la-row.in1 { margin-left: 10px; }
.la-row.in2 { margin-left: 20px; }
.la-row.on {
  background: var(--accent);
  opacity: 0.9;
}
.icon-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  color: var(--text);
  min-height: 36px;
  align-content: flex-start;
}
/* MCP toggle + fields */
.toggle {
  width: 42px;
  height: 24px;
  border-radius: 999px;
  background: var(--bg-active);
  border: 1px solid var(--border-strong);
  position: relative;
  transition: background 0.15s;
}
.toggle .knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--text-dim);
  transition: transform 0.15s, background 0.15s;
}
.toggle.on {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.toggle.on .knob {
  transform: translateX(18px);
  background: var(--accent);
}
.toggle.on.warn {
  background: var(--danger-soft);
  border-color: var(--danger);
}
.toggle.on.warn .knob {
  background: var(--danger);
}
.status {
  font-size: var(--fs-sm);
  font-family: var(--mono);
  margin: 4px 0 8px;
}
.status-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.status.ok {
  color: var(--ok-text);
}
.status.bad {
  color: var(--text-faint);
}
.input.port {
  width: 96px;
}
.input.mono {
  font-family: var(--mono);
  font-size: var(--fs-sm);
}
.mcp-field {
  margin-top: 16px;
}
.mcp-field > label {
  font-size: var(--fs-sm);
  color: var(--text-dim);
  margin-bottom: 4px;
}
.hint {
  font-size: var(--fs-sm);
  color: var(--text-faint);
  line-height: 1.5;
  margin: 4px 0;
}
.cmd {
  display: flex;
  align-items: stretch;
  gap: 7px;
  margin: 4px 0;
}
.cmd code {
  flex: 1;
  font-family: var(--mono);
  font-size: var(--fs-sm);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 8px 10px;
  word-break: break-all;
  user-select: all;
}
.about {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
}
.dev-logo {
  height: 56px;
  width: auto;
  margin-bottom: 16px;
  object-fit: contain;
}
.about h2 {
  font-size: var(--fs-xl);
}
.ver {
  color: var(--text-faint);
  font-size: var(--fs-sm);
  margin-top: 2px;
}
.tag {
  margin-top: 14px;
  font-size: var(--fs-md);
  color: var(--text);
}
.by {
  margin: 10px auto 18px;
  max-width: 360px;
  font-size: var(--fs-base);
  color: var(--text-dim);
  line-height: 1.5;
}
.by a {
  color: var(--accent-text);
}
.legal {
  margin-top: 18px;
  font-size: var(--fs-xs);
  color: var(--text-faint);
}

/* SSH tunnel profiles */
.ssh-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}
.ssh-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-elevated);
}
.ssh-item.editing {
  border-color: var(--accent);
}
.ssh-item-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.ssh-item-name {
  font-weight: 500;
  color: var(--text);
}
.ssh-item-detail {
  font-size: var(--fs-sm);
  color: var(--text-dim);
  font-family: var(--mono);
}
.ssh-item-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}
.ssh-item-actions .danger:hover {
  color: var(--danger-text);
}
.empty-hint {
  color: var(--text-faint);
  font-size: var(--fs-base);
  margin-bottom: 20px;
}
.ssh-editor {
  border-top: 1px solid var(--border);
  padding-top: 18px;
}
.ssh-editor h3 {
  margin: 0 0 14px;
  font-size: var(--fs-md);
  color: var(--text);
}
.ssh-editor-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.span2 {
  grid-column: 1 / -1;
}
.span2-host {
  grid-column: 1 / 2;
}
.key-row {
  display: flex;
  gap: 8px;
}
.key-row .input {
  flex: 1;
}
.ssh-note {
  font-size: var(--fs-xs);
  color: var(--text-faint);
  line-height: 1.5;
}
.vault-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  margin-bottom: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-elevated);
}
.vault-box-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  color: var(--accent-text);
}
.vault-box-main > div {
  min-width: 0;
  color: var(--text);
}
.vault-box > .btn {
  flex: none;
  white-space: nowrap;
}
.vault-box-main small {
  display: block;
  color: var(--text-faint);
  font-size: var(--fs-sm);
  margin-top: 2px;
}
.vault-missing {
  color: var(--warn-text) !important;
}
.vault-path {
  font-size: var(--fs-base);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vault-path.mono {
  font-family: var(--mono);
  color: var(--text-dim);
  margin-bottom: 12px;
}
.vault-actions {
  display: flex;
  gap: 8px;
  margin: 6px 0 12px;
}
.vault-editor {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}
.vault-editor h3 {
  font-size: var(--fs-base);
  font-weight: 600;
  margin-bottom: 8px;
}
.check {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-dim);
  font-size: var(--fs-base);
}
.vault-success {
  margin-top: 10px;
  font-size: var(--fs-sm);
  color: var(--ok-text);
}
.ssh-err {
  margin-top: 10px;
  font-size: var(--fs-sm);
  color: var(--danger-text);
}
.field-title {
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--text-dim);
}
</style>
