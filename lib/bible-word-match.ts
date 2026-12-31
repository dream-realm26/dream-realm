/**
 * Match a Bible Graphe / local lexicon entry to a mapping symbol.
 * English names are compared after case, plural, and simple-stem folding.
 * A lemma or transliteration match with the AI wording is also accepted.
 */

const IRREGULAR_PLURALS: Record<string, string> = {
  men: 'man',
  women: 'woman',
  children: 'child',
  feet: 'foot',
  teeth: 'tooth',
  mice: 'mouse',
  people: 'person',
}

export function normalizeEnglishToken(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

export function stemEnglishToken(value: string): string {
  const token = normalizeEnglishToken(value)
  if (!token) return ''
  if (IRREGULAR_PLURALS[token]) return IRREGULAR_PLURALS[token]
  if (token.endsWith('ies') && token.length > 4) return `${token.slice(0, -3)}y`
  if (token.endsWith('ves') && token.length > 4) return `${token.slice(0, -3)}f`
  if (token.endsWith('ses') && token.length > 4) return token.slice(0, -2)
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) return token.slice(0, -1)
  if (token.endsWith('ing') && token.length > 5) return token.slice(0, -3)
  if (token.endsWith('ed') && token.length > 4) return token.slice(0, -2)
  return token
}

export function englishTokens(value: string): string[] {
  return value
    .split(/[^A-Za-z0-9]+/)
    .map(stemEnglishToken)
    .filter((token) => token.length >= 3)
}

function haystackTokens(gloss: string, definition: string): Set<string> {
  return new Set(englishTokens(`${gloss} ${definition}`))
}

export function meaningRelatesToSymbol(symbolName: string, gloss: string, definition: string): boolean {
  const symbolTokens = englishTokens(symbolName)
  if (!symbolTokens.length) return false
  const haystack = haystackTokens(gloss, definition)
  const haystackText = `${gloss} ${definition}`.toLowerCase()
  return symbolTokens.some((token) => haystack.has(token) || haystackText.includes(token))
}

function normalizeLemma(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0370-\u03ff\u0590-\u05ff]+/g, '')
}

export function lemmaOrTransliterationMatchesAi(
  word: { lemma: string; transliteration: string },
  symbol: { originalWord: string; transliteration: string },
): boolean {
  const lemma = normalizeLemma(word.lemma)
  const transliteration = normalizeLemma(word.transliteration)
  const aiWord = normalizeLemma(symbol.originalWord)
  const aiTransliteration = normalizeLemma(symbol.transliteration)
  if (aiWord && lemma && (lemma === aiWord || transliteration === aiWord)) return true
  if (aiTransliteration && transliteration && transliteration === aiTransliteration) return true
  if (aiTransliteration && lemma && lemma === aiTransliteration) return true
  return false
}

export function wordMatchesSymbol(
  word: { lemma: string; transliteration: string; gloss: string; definition: string },
  symbol: { name: string; originalWord: string; transliteration: string },
): boolean {
  return (
    meaningRelatesToSymbol(symbol.name, word.gloss, word.definition) ||
    lemmaOrTransliterationMatchesAi(word, symbol)
  )
}

export function englishSearchTerms(symbolName: string): string[] {
  const trimmed = symbolName.trim()
  if (!trimmed) return []
  const terms = [trimmed]
  const tokens = trimmed.split(/[^A-Za-z0-9]+/).filter((token) => token.length >= 3)
  for (const token of tokens) {
    if (!terms.some((term) => term.toLowerCase() === token.toLowerCase())) terms.push(token)
  }
  return terms
}
