import { cleanSymbolLabel } from './patterns'
import { kjvVerses } from './kjv-corpus'
import { ensureSynonymMapLoaded } from './synonym-map'
import { getSql, hasDatabase } from './store'
import type { SymbolSynonymGroup } from './symbol-synonyms'

export type SymbolWordReview = {
  word: string
  count: number
  firstSeen: string
  lastSeen: string
  kjvMatch: boolean
  suggestedGroup: string | null
}

type ReviewStatus = 'open' | 'rejected' | 'resolved'

type MemoryReview = SymbolWordReview & { status: ReviewStatus }

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'of', 'and', 'or', 'like', 'with', 'in', 'on', 'to', 'for', 'from', 'as', 'by',
  'not', 'no', 'up', 'dream', 'dreams', 'imagery', 'this', 'that', 'then', 'than', 'into', 'onto',
])

const globalReviews = globalThis as typeof globalThis & { __dreamRealmWordReviews?: Map<string, MemoryReview> }

function memoryReviews(): Map<string, MemoryReview> {
  if (!globalReviews.__dreamRealmWordReviews) globalReviews.__dreamRealmWordReviews = new Map()
  return globalReviews.__dreamRealmWordReviews
}

let reviewSchemaReady: Promise<void> | null = null
let verseTexts: string[] | null = null

function corpusTexts(): string[] {
  if (!verseTexts) verseTexts = kjvVerses().map((verse) => verse.text.toLowerCase())
  return verseTexts
}

export function safeSingular(word: string): string {
  if (word.length < 4 || word.includes(' ')) return word
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`
  if (/(?:ses|xes|zes|ches|shes)$/.test(word) && word.length > 4) return word.slice(0, -2)
  if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us') && !word.endsWith('is')) return word.slice(0, -1)
  return word
}

export function normalizeReviewWord(raw: string): string | null {
  const cleaned = cleanSymbolLabel(raw).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim()
  if (!cleaned) return null
  const singular = safeSingular(cleaned)
  if (singular.length < 3) return null
  if (STOP_WORDS.has(singular) || STOP_WORDS.has(cleaned)) return null
  return singular
}

function mapWords(groups: SymbolSynonymGroup[]): Set<string> {
  const words = new Set<string>()
  for (const group of groups) {
    words.add(group.canonical.trim().toLowerCase())
    for (const variant of group.variants) {
      const normalized = normalizeReviewWord(variant) ?? variant.trim().toLowerCase()
      if (normalized) words.add(normalized)
      words.add(variant.trim().toLowerCase())
    }
  }
  return words
}

export function wordIsMapped(word: string, groups: SymbolSynonymGroup[]): boolean {
  const words = mapWords(groups)
  return words.has(word) || words.has(safeSingular(word))
}

function wordPattern(word: string): RegExp {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`\\b${escaped}\\b`, 'i')
}

export function kjvHasWord(word: string): boolean {
  const singular = safeSingular(word)
  const patterns = [wordPattern(word)]
  if (singular !== word) patterns.push(wordPattern(singular))
  if (!word.endsWith('s')) patterns.push(wordPattern(`${word}s`))
  return corpusTexts().some((text) => patterns.some((pattern) => pattern.test(text)))
}

export function suggestSymbolGroup(word: string, groups: SymbolSynonymGroup[]): string | null {
  const needle = safeSingular(word)
  let best: { name: string; score: number } | null = null

  for (const group of groups) {
    let score = 0
    const candidates = [group.canonical.toLowerCase(), ...group.variants.map((item) => item.toLowerCase())]
    for (const candidate of candidates) {
      if (candidate.length < 3) continue
      if (needle === candidate || needle.startsWith(candidate) || candidate.startsWith(needle)) score += 4
      else if (needle.includes(candidate) || candidate.includes(needle)) score += 2
      else if (needle.length >= 4 && candidate.length >= 4 && needle.slice(0, 4) === candidate.slice(0, 4)) score += 1
    }
    if (score > 0 && (!best || score > best.score)) best = { name: group.canonical, score }
  }

  const matchingVerses = corpusTexts().filter((text) => wordPattern(needle).test(text) || wordPattern(word).test(text))
  if (matchingVerses.length) {
    for (const group of groups) {
      const groupWords = [group.canonical.toLowerCase(), ...group.variants.map((item) => item.toLowerCase())].filter(
        (item) => item.length >= 3 && item !== needle,
      )
      let hits = 0
      for (const text of matchingVerses) {
        if (groupWords.some((item) => wordPattern(item).test(text))) hits += 1
      }
      if (hits >= 2 && (!best || hits > best.score)) best = { name: group.canonical, score: hits }
    }
  }

  return best?.name ?? null
}

async function ensureReviewSchema() {
  const db = await getSql()
  if (!db) return null
  if (!reviewSchemaReady) {
    reviewSchemaReady = (async () => {
      await db`
        CREATE TABLE IF NOT EXISTS symbol_word_reviews (
          word TEXT PRIMARY KEY,
          count INTEGER NOT NULL,
          first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          kjv_match BOOLEAN NOT NULL DEFAULT FALSE,
          status TEXT NOT NULL DEFAULT 'open'
        )
      `
    })()
  }
  await reviewSchemaReady
  return db
}

function extractedWords(names: string[]): string[] {
  const words = new Set<string>()
  for (const name of names) {
    const cleaned = cleanSymbolLabel(name)
    const whole = normalizeReviewWord(cleaned)
    if (whole) words.add(whole)
    for (const part of cleaned.toLowerCase().split(/[^a-z0-9]+/)) {
      const normalized = normalizeReviewWord(part)
      if (normalized) words.add(normalized)
    }
  }
  return Array.from(words)
}

export async function recordExtractedSymbolWords(names: string[]): Promise<void> {
  try {
    const map = await ensureSynonymMapLoaded()
    const fresh = extractedWords(names).filter((word) => !wordIsMapped(word, map.groups))
    if (!fresh.length) return
    const now = new Date().toISOString()

    if (!hasDatabase()) {
      const store = memoryReviews()
      for (const word of fresh) {
        const current = store.get(word)
        if (current?.status === 'rejected' || current?.status === 'resolved') continue
        if (current) {
          current.count += 1
          current.lastSeen = now
        } else {
          store.set(word, {
            word,
            count: 1,
            firstSeen: now,
            lastSeen: now,
            kjvMatch: kjvHasWord(word),
            suggestedGroup: null,
            status: 'open',
          })
        }
      }
      return
    }

    const db = await ensureReviewSchema()
    if (!db) return
    for (const word of fresh) {
      const kjvMatch = kjvHasWord(word)
      await db`
        INSERT INTO symbol_word_reviews (word, count, first_seen, last_seen, kjv_match, status)
        VALUES (${word}, 1, NOW(), NOW(), ${kjvMatch}, 'open')
        ON CONFLICT (word) DO UPDATE SET
          count = symbol_word_reviews.count + 1,
          last_seen = NOW(),
          kjv_match = EXCLUDED.kjv_match
        WHERE symbol_word_reviews.status = 'open'
      `
    }
  } catch {
    // A mapping must still finish if the review list cannot be updated.
  }
}

export async function listOpenSymbolWordReviews(): Promise<SymbolWordReview[]> {
  const map = await ensureSynonymMapLoaded()
  const rows: SymbolWordReview[] = []

  if (!hasDatabase()) {
    for (const item of Array.from(memoryReviews().values())) {
      if (item.status !== 'open' || wordIsMapped(item.word, map.groups)) continue
      rows.push({
        word: item.word,
        count: item.count,
        firstSeen: item.firstSeen,
        lastSeen: item.lastSeen,
        kjvMatch: item.kjvMatch,
        suggestedGroup: suggestSymbolGroup(item.word, map.groups),
      })
    }
  } else {
    const db = await ensureReviewSchema()
    if (!db) return []
    const found = await db`
      SELECT word, count, first_seen, last_seen, kjv_match
      FROM symbol_word_reviews
      WHERE status = 'open'
      ORDER BY count DESC, word ASC
    `
    for (const row of found) {
      const word = String(row.word)
      if (wordIsMapped(word, map.groups)) continue
      rows.push({
        word,
        count: Number(row.count),
        firstSeen: new Date(String(row.first_seen)).toISOString(),
        lastSeen: new Date(String(row.last_seen)).toISOString(),
        kjvMatch: Boolean(row.kjv_match),
        suggestedGroup: suggestSymbolGroup(word, map.groups),
      })
    }
  }

  return rows.sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
}

export async function countOpenSymbolWordReviews(): Promise<number> {
  return (await listOpenSymbolWordReviews()).length
}

export async function setSymbolWordReviewStatus(word: string, status: ReviewStatus): Promise<void> {
  const normalized = normalizeReviewWord(word)
  if (!normalized) throw new Error('Choose a word to review.')
  if (!hasDatabase()) {
    const current = memoryReviews().get(normalized)
    if (!current) throw new Error('That word is not on the review list.')
    current.status = status
    return
  }
  const db = await ensureReviewSchema()
  if (!db) throw new Error('The review list could not be updated.')
  const rows = await db`
    UPDATE symbol_word_reviews
    SET status = ${status}
    WHERE word = ${normalized}
    RETURNING word
  `
  if (!rows[0]) throw new Error('That word is not on the review list.')
}

export function titleCaseSymbol(word: string): string {
  return word
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
