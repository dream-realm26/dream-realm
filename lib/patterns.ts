import type { DreamRecord } from './types'

export type SymbolPattern = {
  key: string
  name: string
  count: number
  dreamIds: string[]
  meanings: string[]
  verses: { reference: string; quote: string }[]
}

export function normalizeSymbolName(name: string): string {
  const trimmed = name.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '')
  if (!trimmed) return ''
  if (trimmed.endsWith('ies') && trimmed.length > 4) return `${trimmed.slice(0, -3)}y`
  if (trimmed.endsWith('ses') && trimmed.length > 4) return trimmed.slice(0, -2)
  if (trimmed.endsWith('s') && !trimmed.endsWith('ss') && trimmed.length > 3) return trimmed.slice(0, -1)
  return trimmed
}

function displayName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return 'Symbol'
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

export function buildSymbolPatterns(dreams: DreamRecord[]): SymbolPattern[] {
  const map = new Map<string, SymbolPattern>()

  for (const dream of dreams) {
    const seen = new Set<string>()
    for (const symbol of dream.result.symbols ?? []) {
      const key = normalizeSymbolName(symbol.name)
      if (!key || seen.has(key)) continue
      seen.add(key)
      const current = map.get(key) ?? {
        key,
        name: displayName(symbol.name),
        count: 0,
        dreamIds: [],
        meanings: [],
        verses: [],
      }
      current.count += 1
      current.dreamIds.push(dream.id)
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
    .filter((item) => item.count >= 1)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}
