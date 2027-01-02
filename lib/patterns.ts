import { SYMBOL_GROUP_PRIORITY, SYMBOL_SYNONYM_GROUPS, synonymKey, type SymbolSynonymGroup } from './symbol-synonyms'
import type { DiscipleResult, DreamRecord, SeekerResult } from './types'

export type PatternTrend = 'rising' | 'easing' | 'steady' | 'new'

export type SymbolPattern = {
  key: string
  name: string
  count: number
  dreamIds: string[]
  meanings: string[]
  verses: { reference: string; quote: string }[]
  variants: string[]
  firstSeen: string
  lastSeen: string
  dates: string[]
  trend: PatternTrend
}

export type VersePattern = {
  reference: string
  quote: string
  count: number
  dreamIds: string[]
  firstSeen: string
  lastSeen: string
}

export type MonthBucket = {
  month: string
  mappingCount: number
  topSymbols: { name: string; count: number }[]
}

export type PatternInsights = {
  mappingCount: number
  recurringSymbolCount: number
  uniqueSymbolCount: number
  firstDate: string | null
  lastDate: string | null
  symbols: SymbolPattern[]
  verses: VersePattern[]
  months: MonthBucket[]
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'of',
  'and',
  'or',
  'like',
  'with',
  'in',
  'on',
  'to',
  'for',
  'from',
  'as',
  'by',
  'not',
  'no',
  'up',
  'dream',
  'dreams',
  'imagery',
])

const GROUP_DISPLAY = new Map<string, string>()
const GROUP_PRIORITY: string[] = []
const SYNONYM_OF = new Map<string, string>()
const PHRASE_SYNONYMS: { phrase: string; canonical: string }[] = []
let ACTIVE_GROUPS: SymbolSynonymGroup[] = SYMBOL_SYNONYM_GROUPS

export function applySynonymGroups(groups: SymbolSynonymGroup[], priority: string[] = groups.map((group) => group.canonical)) {
  ACTIVE_GROUPS = groups
  GROUP_DISPLAY.clear()
  SYNONYM_OF.clear()
  PHRASE_SYNONYMS.length = 0
  GROUP_PRIORITY.length = 0
  for (const group of groups) {
    const canonical = synonymKey(group.canonical)
    if (!canonical) continue
    GROUP_DISPLAY.set(canonical, group.canonical)
    SYNONYM_OF.set(canonical, canonical)
    for (const word of group.variants) {
      const normalized = word.trim().toLowerCase()
      if (!normalized) continue
      if (normalized.includes(' ')) PHRASE_SYNONYMS.push({ phrase: normalized, canonical })
      else SYNONYM_OF.set(normalized, canonical)
    }
  }
  for (const item of priority) {
    const key = synonymKey(item)
    if (key) GROUP_PRIORITY.push(key)
  }
}

export function currentSynonymGroups(): SymbolSynonymGroup[] {
  return ACTIVE_GROUPS
}

applySynonymGroups(SYMBOL_SYNONYM_GROUPS, SYMBOL_GROUP_PRIORITY)

export function normalizeSymbolName(name: string): string {
  return canonicalSymbolKey(name)
}

export function cleanSymbolLabel(name: string): string {
  return name
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function symbolHead(name: string): string {
  const trimmed = cleanSymbolLabel(name)
  if (!trimmed) return ''
  const split = trimmed.split(/\s*[\/|:—–]\s*|\s+-\s+/)
  return (split[0] ?? trimmed).trim()
}

function stemSymbolToken(token: string): string {
  if (!token) return ''
  if (token.endsWith('ies') && token.length > 4) return `${token.slice(0, -3)}y`
  if (token.endsWith('ses') && token.length > 4) return token.slice(0, -2)
  if (token.endsWith('ing') && token.length > 5) {
    const base = token.slice(0, -3)
    if (SYNONYM_OF.has(base)) return base
    if (SYNONYM_OF.has(`${base}e`)) return `${base}e`
    return base
  }
  if (token.endsWith('ied') && token.length > 4) return `${token.slice(0, -3)}y`
  if (token.endsWith('ed') && token.length > 4) {
    const base = token.slice(0, -2)
    if (SYNONYM_OF.has(base)) return base
    if (SYNONYM_OF.has(`${base}e`)) return `${base}e`
    return base
  }
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) return token.slice(0, -1)
  return token
}

function canonicalToken(token: string): string {
  if (!token) return ''
  const direct = SYNONYM_OF.get(token)
  if (direct) return direct
  const stemmed = stemSymbolToken(token)
  return SYNONYM_OF.get(stemmed) ?? stemmed
}

function tokenizeSymbol(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .map((token) => canonicalToken(token))
    .filter((token) => token && !STOP_WORDS.has(token))
}

function phraseCanonical(name: string): string | null {
  const lower = cleanSymbolLabel(name).toLowerCase()
  for (const item of PHRASE_SYNONYMS) {
    if (lower.includes(item.phrase)) return GROUP_DISPLAY.get(item.canonical) ?? titleCase(item.canonical)
  }
  return null
}

export function symbolSignature(name: string): { head: string; tokens: string[] } {
  const tokens = Array.from(new Set(tokenizeSymbol(name))).sort()
  const headTokens = tokenizeSymbol(symbolHead(name))
  const head = headTokens[0] ?? tokens[0] ?? ''
  return { head, tokens }
}

function titleCase(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return 'Symbol'
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function silenceMeaning(name: string, tokens: string[]): boolean {
  const lower = cleanSymbolLabel(name).toLowerCase()
  if (tokens.includes('silence')) return true
  if (/\bnot\s+answer/.test(lower) || /\bno\s+answer/.test(lower) || /\bwithheld\b/.test(lower)) return true
  return false
}

/** One canonical display name for every label with the same meaning. */
export function canonicalSymbolName(name: string): string {
  const cleaned = cleanSymbolLabel(name)
  const phrase = phraseCanonical(cleaned)
  if (phrase) return phrase
  const tokens = tokenizeSymbol(cleaned)
  if (silenceMeaning(cleaned, tokens)) return 'Silence'
  for (const group of GROUP_PRIORITY) {
    if (tokens.includes(group)) return GROUP_DISPLAY.get(group) ?? titleCase(group)
  }
  const headTokens = tokenizeSymbol(symbolHead(cleaned))
  if (headTokens.length) {
    return titleCase(headTokens.join(' '))
  }
  return titleCase(cleaned || name)
}

/** Stable key: same meaning always resolves to the same key. */
export function canonicalSymbolKey(name: string): string {
  return canonicalSymbolName(name).toLowerCase()
}

export function canonicalizeSymbols<T extends { name: string; scriptures?: { reference: string; quote: string }[] }>(
  symbols: T[],
): T[] {
  const merged: T[] = []
  const indexByKey = new Map<string, number>()
  for (const symbol of symbols) {
    const name = canonicalSymbolName(symbol.name)
    const key = name.toLowerCase()
    if (!key) continue
    const existing = indexByKey.get(key)
    if (existing == null) {
      indexByKey.set(key, merged.length)
      merged.push({ ...symbol, name } as T)
      continue
    }
    const current = merged[existing]!
    if (current.scriptures && symbol.scriptures) {
      const scriptures = [...current.scriptures]
      for (const verse of symbol.scriptures) {
        if (!scriptures.some((item) => item.reference === verse.reference)) scriptures.push(verse)
      }
      merged[existing] = { ...current, scriptures } as T
    }
  }
  return merged
}

export function canonicalizeDreamResult<T extends { symbols?: { name: string }[] }>(result: T): T {
  if (!result.symbols) return result
  return { ...result, symbols: canonicalizeSymbols(result.symbols) } as T
}

function jaccard(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0
  const setB = new Set(b)
  let overlap = 0
  for (const token of a) if (setB.has(token)) overlap += 1
  return overlap / new Set([...a, ...b]).size
}

function sameMeaning(a: string, b: string): boolean {
  const left = symbolSignature(a)
  const right = symbolSignature(b)
  if (!left.tokens.length || !right.tokens.length) return left.head !== '' && left.head === right.head
  if (left.tokens.join('+') === right.tokens.join('+')) return true
  if (left.head && left.head === right.head) return true
  if (jaccard(left.tokens, right.tokens) >= 0.5) return true
  const smaller = left.tokens.length <= right.tokens.length ? left.tokens : right.tokens
  const larger = left.tokens.length <= right.tokens.length ? right.tokens : left.tokens
  return smaller.length > 0 && smaller.every((token) => larger.includes(token)) && smaller.length >= 1 && larger.length - smaller.length <= 2
}

class UnionFind {
  private parent = new Map<string, string>()

  find(value: string): string {
    const current = this.parent.get(value) ?? value
    if (current !== value) {
      const root = this.find(current)
      this.parent.set(value, root)
      return root
    }
    this.parent.set(value, value)
    return value
  }

  union(a: string, b: string) {
    const left = this.find(a)
    const right = this.find(b)
    if (left !== right) this.parent.set(right, left)
  }
}

export function clusterSymbolNames(names: string[]): Map<string, string> {
  const keys = new Map<string, string>()
  for (const name of names) {
    const trimmed = name.trim()
    if (!trimmed) continue
    keys.set(trimmed, canonicalSymbolKey(trimmed))
  }
  return keys
}

function displayName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return 'Symbol'
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

function displayFromVariants(variants: string[]): string {
  return canonicalSymbolName(variants[0] ?? 'Symbol')
}

function trendFor(dates: string[], allDates: string[]): PatternTrend {
  if (dates.length <= 1) return 'new'
  const sortedAll = [...allDates].sort()
  if (sortedAll.length < 2) return 'steady'
  const mid = sortedAll[Math.floor(sortedAll.length / 2)] ?? sortedAll[0]
  const earlier = dates.filter((day) => day < mid).length
  const later = dates.filter((day) => day >= mid).length
  if (later > earlier) return 'rising'
  if (earlier > later) return 'easing'
  return 'steady'
}

export function trendLabel(trend: PatternTrend): string {
  if (trend === 'rising') return 'Seen more often in later mappings'
  if (trend === 'easing') return 'Seen more often in earlier mappings'
  if (trend === 'new') return 'Seen once so far'
  return 'Seen at a similar pace over time'
}

function collectNames(dreams: DreamRecord[]): string[] {
  return dreams.flatMap((dream) => (dream.result.symbols ?? []).map((symbol) => symbol.name))
}

export function symbolKeyLookup(dreams: DreamRecord[]): (name: string) => string {
  const clustered = clusterSymbolNames(collectNames(dreams))
  return (name: string) => clustered.get(name.trim()) || canonicalSymbolKey(name)
}

export function buildSymbolPatterns(dreams: DreamRecord[]): SymbolPattern[] {
  const keyFor = symbolKeyLookup(dreams)
  const map = new Map<string, SymbolPattern>()
  const ordered = [...dreams].sort((a, b) => (a.dreamDate < b.dreamDate ? -1 : a.dreamDate > b.dreamDate ? 1 : 0))
  const allDates = ordered.map((dream) => dream.dreamDate)

  for (const dream of ordered) {
    const seen = new Set<string>()
    for (const symbol of dream.result.symbols ?? []) {
      const key = keyFor(symbol.name)
      if (!key || seen.has(key)) continue
      seen.add(key)
      const current = map.get(key) ?? {
        key,
        name: canonicalSymbolName(symbol.name),
        count: 0,
        dreamIds: [],
        meanings: [],
        verses: [],
        variants: [],
        firstSeen: dream.dreamDate,
        lastSeen: dream.dreamDate,
        dates: [],
        trend: 'new' as PatternTrend,
      }
      current.count += 1
      current.dreamIds.push(dream.id)
      current.dates.push(dream.dreamDate)
      if (dream.dreamDate < current.firstSeen) current.firstSeen = dream.dreamDate
      if (dream.dreamDate > current.lastSeen) current.lastSeen = dream.dreamDate
      const variant = symbol.name.trim()
      if (variant && !current.variants.includes(variant)) current.variants.push(variant)
      if (symbol.meaning && !current.meanings.includes(symbol.meaning)) {
        current.meanings.push(symbol.meaning)
      }
      if ('scriptures' in symbol) {
        for (const verse of symbol.scriptures) {
          if (!current.verses.some((item) => item.reference === verse.reference)) {
            current.verses.push(verse)
          }
        }
      }
      map.set(key, current)
    }
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      name: displayFromVariants(item.variants),
      trend: trendFor(item.dates, allDates),
    }))
    .filter((item) => item.count >= 1)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

function mappingVerses(dream: DreamRecord): { reference: string; quote: string }[] {
  const result = dream.result as SeekerResult | DiscipleResult
  const items: { reference: string; quote: string }[] = []
  if ('scriptureAnchor' in result && result.scriptureAnchor) {
    items.push({
      reference: result.scriptureAnchor,
      quote: result.scriptureAnchorQuote || '',
    })
  }
  for (const symbol of result.symbols ?? []) {
    if ('scriptures' in symbol) {
      for (const verse of symbol.scriptures) items.push(verse)
    }
  }
  return items
}

export function buildVersePatterns(dreams: DreamRecord[]): VersePattern[] {
  const map = new Map<string, VersePattern>()
  for (const dream of dreams) {
    const seen = new Set<string>()
    for (const verse of mappingVerses(dream)) {
      const key = verse.reference.trim().toLowerCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      const current = map.get(key) ?? {
        reference: verse.reference,
        quote: verse.quote,
        count: 0,
        dreamIds: [],
        firstSeen: dream.dreamDate,
        lastSeen: dream.dreamDate,
      }
      current.count += 1
      current.dreamIds.push(dream.id)
      if (dream.dreamDate < current.firstSeen) current.firstSeen = dream.dreamDate
      if (dream.dreamDate > current.lastSeen) current.lastSeen = dream.dreamDate
      map.set(key, current)
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.reference.localeCompare(b.reference))
}

export function buildMonthBuckets(dreams: DreamRecord[]): MonthBucket[] {
  const keyFor = symbolKeyLookup(dreams)
  const map = new Map<string, { mappingCount: number; symbols: Map<string, { name: string; count: number }> }>()
  for (const dream of dreams) {
    const month = dream.dreamDate.slice(0, 7)
    const current = map.get(month) ?? { mappingCount: 0, symbols: new Map() }
    current.mappingCount += 1
    const seen = new Set<string>()
    for (const symbol of dream.result.symbols ?? []) {
      const key = keyFor(symbol.name)
      if (!key || seen.has(key)) continue
      seen.add(key)
      const entry = current.symbols.get(key) ?? { name: canonicalSymbolName(symbol.name), count: 0 }
      entry.count += 1
      current.symbols.set(key, entry)
    }
    map.set(month, current)
  }
  return Array.from(map.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([month, value]) => ({
      month,
      mappingCount: value.mappingCount,
      topSymbols: Array.from(value.symbols.values())
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
        .slice(0, 4),
    }))
}

export function buildPatternInsights(dreams: DreamRecord[]): PatternInsights {
  const symbols = buildSymbolPatterns(dreams)
  const dates = dreams.map((dream) => dream.dreamDate).sort()
  return {
    mappingCount: dreams.length,
    recurringSymbolCount: symbols.filter((item) => item.count >= 2).length,
    uniqueSymbolCount: symbols.length,
    firstDate: dates[0] ?? null,
    lastDate: dates[dates.length - 1] ?? null,
    symbols,
    verses: buildVersePatterns(dreams),
    months: buildMonthBuckets(dreams),
  }
}

export function dreamHasSymbol(dream: DreamRecord, key: string, _dreams: DreamRecord[] = [dream]): boolean {
  return (dream.result.symbols ?? []).some((symbol) => canonicalSymbolKey(symbol.name) === key)
}

export function symbolMatchesQuery(name: string, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return false
  if (name.toLowerCase().includes(q)) return true
  if (canonicalSymbolKey(name) === canonicalSymbolKey(query)) return true
  return sameMeaning(name, query)
}
