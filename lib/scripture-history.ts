import { BIBLE_BOOKS, extractReference, formatReference } from './bible-refs'
import type { DiscipleResult, DreamRecord, JournalRecord, SeekerResult } from './types'

export type ScriptureAppearance = {
  kind: 'mapping' | 'journal'
  id: string
  title: string
  date: string
  href: string
}

export type ScriptureIndexItem = {
  key: string
  reference: string
  quote: string
  appearances: ScriptureAppearance[]
}

const BOOK_NAMES = BIBLE_BOOKS.flatMap((book) => [book.name, ...book.aliases.filter((alias) => alias.length > 2)])
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

const REFERENCE_RE = new RegExp(
  `\\b((?:[1-3]\\s*)?(?:${BOOK_NAMES.join('|')}))\\s+(\\d{1,3})(?::(\\d{1,3})(?:\\s*[-–—]\\s*(?:(\\d{1,3}):)?(\\d{1,3}))?)?`,
  'gi',
)

export function scriptureKey(reference: string): string {
  const parsed = extractReference(reference)
  if (!parsed) return reference.trim().toLowerCase().replace(/\s+/g, ' ')
  return formatReference(parsed).toLowerCase()
}

export function displayReference(reference: string): string {
  return extractReference(reference)?.display ?? reference.trim()
}

export function findReferencesInText(text: string): string[] {
  const found: string[] = []
  const seen = new Set<string>()
  REFERENCE_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = REFERENCE_RE.exec(text))) {
    const raw = match[0]
    const parsed = extractReference(raw)
    if (!parsed) continue
    const key = scriptureKey(parsed.display)
    if (seen.has(key)) continue
    seen.add(key)
    found.push(parsed.display)
  }
  return found
}

function mappingReferences(dream: DreamRecord): { reference: string; quote: string }[] {
  const items: { reference: string; quote: string }[] = []
  const result = dream.result as SeekerResult | DiscipleResult
  if ('scriptureAnchor' in result && result.scriptureAnchor) {
    items.push({
      reference: result.scriptureAnchor,
      quote: result.scriptureAnchorQuote || 'Scripture anchor for this mapping.',
    })
  }
  for (const symbol of result.symbols ?? []) {
    if ('scriptures' in symbol) {
      for (const scripture of symbol.scriptures) {
        items.push({ reference: scripture.reference, quote: scripture.quote })
      }
    }
  }
  if ('relatedPassages' in result) {
    for (const passage of result.relatedPassages ?? []) {
      items.push({ reference: passage.reference, quote: passage.quote })
    }
  }
  for (const similar of result.similarDreams ?? []) {
    items.push({ reference: similar.reference, quote: similar.quote })
  }
  return items
}

export function buildScriptureIndex(dreams: DreamRecord[], journal: JournalRecord[]): ScriptureIndexItem[] {
  const map = new Map<string, ScriptureIndexItem>()

  const add = (reference: string, quote: string, appearance: ScriptureAppearance) => {
    const key = scriptureKey(reference)
    if (!key) return
    const current = map.get(key) ?? {
      key,
      reference: displayReference(reference),
      quote: quote || 'This verse appears in your saved mappings or journal.',
      appearances: [],
    }
    if (quote && current.quote.startsWith('This verse appears')) current.quote = quote
    if (!current.appearances.some((item) => item.kind === appearance.kind && item.id === appearance.id)) {
      current.appearances.push(appearance)
    }
    map.set(key, current)
  }

  for (const dream of dreams) {
    const appearance: ScriptureAppearance = {
      kind: 'mapping',
      id: dream.id,
      title: dream.title,
      date: dream.dreamDate,
      href: `/dream-mapping/${dream.id}`,
    }
    for (const item of mappingReferences(dream)) {
      add(item.reference, item.quote, appearance)
    }
  }

  for (const entry of journal) {
    const appearance: ScriptureAppearance = {
      kind: 'journal',
      id: entry.id,
      title: entry.title,
      date: entry.entryDate,
      href: `/journal?entry=${encodeURIComponent(entry.id)}`,
    }
    for (const reference of findReferencesInText(`${entry.title}\n${entry.body}`)) {
      add(reference, '', appearance)
    }
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      appearances: [...item.appearances].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    }))
    .sort((a, b) => b.appearances.length - a.appearances.length || a.reference.localeCompare(b.reference))
}

export function appearanceCountLabel(count: number): string {
  if (count <= 1) return 'This verse has appeared once in your journal or mappings.'
  return `This verse has appeared ${count} times in your journal or mappings.`
}
