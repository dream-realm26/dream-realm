export const BIBLE_GRAPHE_ENDPOINT = 'https://www.biblegraphe.com/api/mcp'

export type BibleGrapheTool =
  | 'lookup_passage'
  | 'get_cross_references'
  | 'lookup_word'
  | 'search_scripture'

const ALLOWED_KEYS: Record<BibleGrapheTool, readonly string[]> = {
  lookup_passage: ['reference', 'translation'],
  get_cross_references: ['reference', 'kind', 'translation', 'limit'],
  lookup_word: ['query', 'lang'],
  search_scripture: ['query', 'lang', 'translation', 'tier', 'limit'],
}

const MAX_LENGTH: Record<string, number> = {
  reference: 80,
  query: 80,
  kind: 16,
  translation: 8,
  lang: 4,
  tier: 16,
}

export class UnsafeBibleLookupError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UnsafeBibleLookupError'
  }
}

function looksPersonal(value: string): boolean {
  if (value.includes('\n') || value.includes('\r')) return true
  if (/@/.test(value)) return true
  if (/\b(i dreamed|in my dream|my dream)\b/i.test(value)) return true
  return false
}

export function sanitizeBibleGrapheArgs(
  tool: BibleGrapheTool,
  args: Record<string, unknown>,
): Record<string, string | number> {
  if ('include_interlinear' in args) {
    throw new UnsafeBibleLookupError('Bible Graphe lookups must not request interlinear text.')
  }

  const allowed = new Set(ALLOWED_KEYS[tool])
  const clean: Record<string, string | number> = {}

  for (const [key, value] of Object.entries(args)) {
    if (!allowed.has(key)) {
      throw new UnsafeBibleLookupError(`Bible Graphe lookup rejected unexpected field: ${key}`)
    }
    if (value == null) continue
    if (typeof value === 'number') {
      if (key !== 'limit' || !Number.isInteger(value) || value < 1 || value > 50) {
        throw new UnsafeBibleLookupError('Bible Graphe lookup rejected an invalid numeric field.')
      }
      clean[key] = value
      continue
    }
    if (typeof value !== 'string') {
      throw new UnsafeBibleLookupError('Bible Graphe lookups may send only short reference or word strings.')
    }
    const trimmed = value.trim()
    const max = MAX_LENGTH[key] ?? 80
    if (!trimmed || trimmed.length > max || looksPersonal(trimmed)) {
      throw new UnsafeBibleLookupError('Bible Graphe lookups may send only references, Strong’s numbers, words, or search terms.')
    }
    clean[key] = trimmed
  }

  if (tool === 'lookup_passage' || tool === 'get_cross_references' || tool === 'search_scripture') {
    clean.translation = 'kjv'
  }

  if (tool === 'lookup_passage' && typeof clean.reference !== 'string') {
    throw new UnsafeBibleLookupError('A Scripture reference is required.')
  }
  if (tool === 'get_cross_references' && typeof clean.reference !== 'string') {
    throw new UnsafeBibleLookupError('A Scripture reference is required.')
  }
  if ((tool === 'lookup_word' || tool === 'search_scripture') && typeof clean.query !== 'string') {
    throw new UnsafeBibleLookupError('A word or search term is required.')
  }

  return clean
}

export function bibleLookupPayloadContainsDream(payload: unknown, dream: string): boolean {
  const haystack = JSON.stringify(payload).toLowerCase()
  const needle = dream.trim().toLowerCase()
  if (!needle) return false
  if (haystack.includes(needle)) return true
  const snippet = needle.slice(0, Math.min(40, needle.length))
  return snippet.length >= 16 && haystack.includes(snippet)
}
