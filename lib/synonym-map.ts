import { createId } from './ids'
import { applySynonymGroups, currentSynonymGroups } from './patterns'
import { clearBiblicalCaches } from './symbol-bible'
import {
  SYMBOL_GROUP_PRIORITY,
  SYMBOL_SYNONYM_GROUPS,
  type SymbolSynonymGroup,
  type SynonymHistoryEntry,
  type SynonymMapDocument,
} from './symbol-synonyms'
import { getSql, hasDatabase } from './store'

export type { SynonymHistoryEntry, SynonymMapDocument }

type MemorySynonymState = {
  current: SynonymMapDocument | null
  history: SynonymHistoryEntry[]
  version: string
}

const globalSynonyms = globalThis as typeof globalThis & { __dreamRealmSynonyms?: MemorySynonymState }

function memoryState(): MemorySynonymState {
  if (!globalSynonyms.__dreamRealmSynonyms) {
    globalSynonyms.__dreamRealmSynonyms = { current: null, history: [], version: 'code' }
  }
  return globalSynonyms.__dreamRealmSynonyms
}

let loadedVersion = ''
let synonymSchemaReady: Promise<void> | null = null

export function defaultSynonymMap(): SynonymMapDocument {
  return {
    groups: SYMBOL_SYNONYM_GROUPS.map((group) => ({
      canonical: group.canonical,
      variants: [...group.variants],
    })),
    priority: [...SYMBOL_GROUP_PRIORITY],
  }
}

function cleanWord(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

export function validateSynonymMap(document: SynonymMapDocument): string | null {
  if (!document.groups.length) return 'Add at least one symbol group.'
  const canonicals = new Set<string>()
  const words = new Map<string, string>()
  for (const group of document.groups) {
    const canonical = cleanWord(group.canonical)
    if (!canonical) return 'Each group needs a canonical symbol name.'
    const canonicalKey = canonical.toLowerCase()
    if (canonicals.has(canonicalKey)) return `The symbol ${canonical} appears more than once.`
    canonicals.add(canonicalKey)
    if (!group.variants.length) return `${canonical} needs at least one word.`
    for (const raw of group.variants) {
      const word = cleanWord(raw)
      if (!word) return 'Words cannot be blank.'
      const key = word.toLowerCase()
      const owner = words.get(key)
      if (owner) return `The word "${word}" is already in ${owner}.`
      words.set(key, canonical)
    }
  }
  return null
}

function normalizeDocument(document: SynonymMapDocument): SynonymMapDocument {
  const groups = document.groups.map((group) => ({
    canonical: cleanWord(group.canonical),
    variants: group.variants.map(cleanWord).filter(Boolean),
  }))
  const names = new Set(groups.map((group) => group.canonical.toLowerCase()))
  const priority = document.priority
    .map(cleanWord)
    .filter((item) => names.has(item.toLowerCase()))
  for (const group of groups) {
    if (!priority.some((item) => item.toLowerCase() === group.canonical.toLowerCase())) {
      priority.push(group.canonical)
    }
  }
  return { groups, priority }
}

function applyDocument(document: SynonymMapDocument, version: string) {
  applySynonymGroups(document.groups, document.priority)
  clearBiblicalCaches()
  loadedVersion = version
}

async function ensureSynonymSchema() {
  const db = await getSql()
  if (!db) return null
  if (!synonymSchemaReady) {
    synonymSchemaReady = (async () => {
      await db`
        CREATE TABLE IF NOT EXISTS symbol_synonym_current (
          id TEXT PRIMARY KEY,
          version TEXT NOT NULL,
          groups JSONB NOT NULL,
          priority JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_by TEXT NOT NULL DEFAULT ''
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS symbol_synonym_history (
          id TEXT PRIMARY KEY,
          version TEXT NOT NULL,
          groups JSONB NOT NULL,
          priority JSONB NOT NULL,
          summary TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          created_by TEXT NOT NULL DEFAULT ''
        )
      `
    })()
  }
  await synonymSchemaReady
  return db
}

function parseGroups(value: unknown): SymbolSynonymGroup[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const row = item as { canonical?: unknown; variants?: unknown }
    if (typeof row.canonical !== 'string' || !Array.isArray(row.variants)) return []
    return [{
      canonical: row.canonical,
      variants: row.variants.filter((word): word is string => typeof word === 'string'),
    }]
  })
}

function parsePriority(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

export async function ensureSynonymMapLoaded(): Promise<SynonymMapDocument> {
  if (!hasDatabase()) {
    const current = memoryState().current ?? defaultSynonymMap()
    if (loadedVersion !== memoryState().version) applyDocument(current, memoryState().version)
    return current
  }

  try {
    const db = await ensureSynonymSchema()
    if (!db) {
      const fallback = defaultSynonymMap()
      applyDocument(fallback, 'code')
      return fallback
    }
    const rows = await db`SELECT version, groups, priority FROM symbol_synonym_current WHERE id = 'current' LIMIT 1`
    if (!rows[0]) {
      const seeded = defaultSynonymMap()
      await saveSynonymMap(seeded, 'Seeded from the site synonym map', 'system')
      return seeded
    }
    const version = String(rows[0].version)
    const document = normalizeDocument({
      groups: parseGroups(rows[0].groups),
      priority: parsePriority(rows[0].priority),
    })
    if (!document.groups.length) {
      const fallback = defaultSynonymMap()
      applyDocument(fallback, 'code')
      return fallback
    }
    if (loadedVersion !== version) applyDocument(document, version)
    return document
  } catch {
    const fallback = defaultSynonymMap()
    applyDocument(fallback, 'code')
    return fallback
  }
}

export async function listSynonymHistory(): Promise<SynonymHistoryEntry[]> {
  if (!hasDatabase()) {
    return [...memoryState().history].reverse()
  }
  const db = await ensureSynonymSchema()
  if (!db) return []
  const rows = await db`
    SELECT id, summary, created_at, created_by, groups, priority
    FROM symbol_synonym_history
    ORDER BY created_at DESC
    LIMIT 40
  `
  return rows.map((row) => ({
    id: String(row.id),
    summary: String(row.summary),
    createdAt: new Date(String(row.created_at)).toISOString(),
    createdBy: String(row.created_by),
    groups: parseGroups(row.groups),
    priority: parsePriority(row.priority),
  }))
}

export async function saveSynonymMap(
  document: SynonymMapDocument,
  summary: string,
  createdBy: string,
): Promise<SynonymMapDocument> {
  const normalized = normalizeDocument(document)
  const error = validateSynonymMap(normalized)
  if (error) throw new Error(error)
  const version = createId('syn_')
  const historyId = createId('syh_')
  const now = new Date().toISOString()

  if (!hasDatabase()) {
    const state = memoryState()
    state.current = normalized
    state.version = version
    state.history.push({
      id: historyId,
      summary,
      createdAt: now,
      createdBy,
      groups: normalized.groups,
      priority: normalized.priority,
    })
    applyDocument(normalized, version)
    return normalized
  }

  const db = await ensureSynonymSchema()
  if (!db) throw new Error('The synonym map could not be saved.')
  await db`
    INSERT INTO symbol_synonym_current (id, version, groups, priority, updated_at, updated_by)
    VALUES ('current', ${version}, ${db.json(normalized.groups)}, ${db.json(normalized.priority)}, NOW(), ${createdBy})
    ON CONFLICT (id) DO UPDATE SET
      version = EXCLUDED.version,
      groups = EXCLUDED.groups,
      priority = EXCLUDED.priority,
      updated_at = NOW(),
      updated_by = EXCLUDED.updated_by
  `
  await db`
    INSERT INTO symbol_synonym_history (id, version, groups, priority, summary, created_at, created_by)
    VALUES (${historyId}, ${version}, ${db.json(normalized.groups)}, ${db.json(normalized.priority)}, ${summary}, NOW(), ${createdBy})
  `
  applyDocument(normalized, version)
  return normalized
}

export async function restoreSynonymVersion(historyId: string, createdBy: string): Promise<SynonymMapDocument> {
  const history = await listSynonymHistory()
  const entry = history.find((item) => item.id === historyId)
  if (!entry) throw new Error('That earlier version was not found.')
  return saveSynonymMap(
    { groups: entry.groups, priority: entry.priority },
    `Restored the version from ${entry.createdAt}`,
    createdBy,
  )
}

export function activeSynonymMap(): SynonymMapDocument {
  return {
    groups: currentSynonymGroups(),
    priority: currentSynonymGroups().map((group) => group.canonical),
  }
}
