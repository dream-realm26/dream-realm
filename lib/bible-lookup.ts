import {
  grapheCrossReferences,
  grapheLookupPassage,
  grapheLookupWord,
  grapheSearchScripture,
  isBibleGrapheNotFoundError,
  isBibleGrapheNotFoundText,
} from './bible-graphe'
import {
  localGetCrossReferences,
  localLookupPassage,
  localLookupWord,
  localSearchLexiconByEnglish,
  localSearchScripture,
} from './bible-local'
import { cacheKeyForLookup } from './bible-graphe'
import { sanitizeBibleGrapheArgs, type BibleGrapheTool } from './bible-privacy'
import {
  bibleGraphePassageUrl,
  bibleGrapheWordUrl,
  extractLink,
  extractPassageQuote,
  extractReference,
  firstHeading,
  isKjvHeading,
  langCodeFromLanguage,
  languageFromStrongs,
  normalizeStrongs,
  parseReference,
  verseReferenceForLookup,
} from './bible-refs'
import { localBibleReady, readLookupCache, writeLookupCache } from './bible-store'
import {
  englishSearchTerms,
  meaningRelatesToSymbol,
  wordMatchesSymbol,
} from './bible-word-match'
import {
  alignStoryHighlights,
  clipStoryParagraphs,
  findReferencesInText,
  hasStoryFormat,
  joinStoryParagraphs,
  replaceNearestQuote,
} from './story-mapping'
import type { DiscipleResult, DiscipleSymbol, ScriptureRef, SeekerResult, SeekerSymbol, SimilarDream, StoryHighlight } from './types'

export const SCRIPTURE_LOOKUP_UNAVAILABLE =
  'Scripture lookup is briefly unavailable. Please try again in a few minutes.'

export class ScriptureLookupUnavailableError extends Error {
  constructor() {
    super(SCRIPTURE_LOOKUP_UNAVAILABLE)
    this.name = 'ScriptureLookupUnavailableError'
  }
}

export class ScriptureNotFoundError extends Error {
  constructor(message = 'Scripture reference was not found.') {
    super(message)
    this.name = 'ScriptureNotFoundError'
  }
}

export function isScriptureLookupUnavailableError(error: unknown): boolean {
  return error instanceof ScriptureLookupUnavailableError ||
    (error instanceof Error && error.name === 'ScriptureLookupUnavailableError')
}

export function isScriptureNotFoundError(error: unknown): boolean {
  return error instanceof ScriptureNotFoundError ||
    (error instanceof Error && error.name === 'ScriptureNotFoundError')
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}

function logLookupIssue(
  tool: BibleGrapheTool,
  source: 'bible-graphe' | 'local' | 'cache',
  error: unknown,
  extra?: Record<string, string | number | undefined>,
): void {
  console.error('[dream-realm] scripture lookup', {
    tool,
    source,
    error: errorMessage(error),
    ...extra,
  })
}

function isNotFoundFailure(error: unknown): boolean {
  if (isBibleGrapheNotFoundError(error) || isScriptureNotFoundError(error)) return true
  return isBibleGrapheNotFoundText(errorMessage(error)) ||
    /could not be parsed|was not KJV|had no KJV text|no KJV/i.test(errorMessage(error))
}

export type PassageLookup = {
  reference: string
  quote: string
  sourceUrl: string
  source: 'bible-graphe' | 'local' | 'cache'
  raw: string
}

export type WordLookup = {
  strongs: string
  lemma: string
  transliteration: string
  gloss: string
  definition: string
  language: 'Hebrew' | 'Greek'
  sourceUrl: string
  source: 'bible-graphe' | 'local' | 'cache'
  raw: string
}

export type CrossRefLookup = {
  reference: string
  quote: string
  sourceUrl: string
}

type LookupFns = {
  graphePassage: typeof grapheLookupPassage
  grapheWord: typeof grapheLookupWord
  grapheXrefs: typeof grapheCrossReferences
  grapheSearch: typeof grapheSearchScripture
  localPassage: typeof localLookupPassage
  localWord: typeof localLookupWord
  localXrefs: typeof localGetCrossReferences
  localSearch: typeof localSearchScripture
  localEnglishLexicon: typeof localSearchLexiconByEnglish
  localReady: typeof localBibleReady
}

const defaultFns: LookupFns = {
  graphePassage: grapheLookupPassage,
  grapheWord: grapheLookupWord,
  grapheXrefs: grapheCrossReferences,
  grapheSearch: grapheSearchScripture,
  localPassage: localLookupPassage,
  localWord: localLookupWord,
  localXrefs: localGetCrossReferences,
  localSearch: localSearchScripture,
  localEnglishLexicon: localSearchLexiconByEnglish,
  localReady: localBibleReady,
}

let fns: LookupFns = { ...defaultFns }

export function setBibleLookupFnsForTests(partial: Partial<LookupFns> | null): void {
  fns = partial ? { ...defaultFns, ...partial } : { ...defaultFns }
}

async function cached<T>(tool: BibleGrapheTool, args: Record<string, unknown>, load: () => Promise<T>): Promise<T> {
  const clean = sanitizeBibleGrapheArgs(tool, args)
  const key = cacheKeyForLookup(tool, clean)
  const hit = await readLookupCache(key)
  if (hit != null) return hit as T
  const value = await load()
  await writeLookupCache({
    cacheKey: key,
    tool,
    translation: 'kjv',
    payload: value,
  })
  return value
}

function parseWordResult(text: string, fallbackQuery: string, lang?: 'he' | 'gr'): WordLookup | null {
  if (/no hebrew or greek lexicon entry found/i.test(text)) return null
  const heading = firstHeading(text)
  const match = heading.match(/^(.*?)\s+\((.*?)\)\s+[—-]\s+([HG]\d+)/)
  // Do not invent a Strong's entry from the query when Bible Graphe did not return a lexicon heading.
  if (!match) return null
  const strongs = normalizeStrongs(match[3] || fallbackQuery)
  if (!strongs) return null
  const languageLine = text.match(/\*\*Language:\*\*\s*(.+)/i)?.[1] ?? ''
  const language: 'Hebrew' | 'Greek' =
    /greek/i.test(languageLine) || strongs.startsWith('G') || lang === 'gr' ? 'Greek' : 'Hebrew'
  const gloss = text.match(/\*\*Meaning:\*\*\s*(.+)/i)?.[1]?.trim() || ''
  const definition = text.split(/## Definition[^\n]*\n/i)[1]?.trim() || gloss
  return {
    strongs,
    lemma: match?.[1]?.trim() || fallbackQuery,
    transliteration: match?.[2]?.trim() || '',
    gloss,
    definition,
    language,
    sourceUrl: extractLink(text) || bibleGrapheWordUrl(strongs),
    source: 'bible-graphe',
    raw: text,
  }
}

async function localSourceReady(): Promise<boolean> {
  try {
    return await fns.localReady()
  } catch (error) {
    logLookupIssue('lookup_passage', 'local', error)
    return false
  }
}

function throwIfSourcesDown(grapheFailedHard: boolean, localFailedHard: boolean, localReady: boolean): void {
  if (grapheFailedHard && (localFailedHard || !localReady)) {
    throw new ScriptureLookupUnavailableError()
  }
}

export async function lookupPassage(reference: string): Promise<PassageLookup> {
  const parsed = extractReference(reference) ?? parseReference(reference)
  const display = parsed?.display ?? reference.trim()
  let grapheFailedHard = false

  try {
    const result = await cached('lookup_passage', { reference: display, translation: 'kjv' }, async () => {
      const raw = await fns.graphePassage(display)
      if (!isKjvHeading(raw)) {
        throw new Error('Bible Graphe passage was not KJV')
      }
      const quote = extractPassageQuote(raw)
      if (!quote) throw new Error('Bible Graphe passage had no KJV text')
      return {
        reference: display,
        quote,
        sourceUrl: extractLink(raw) || bibleGraphePassageUrl(display),
        source: 'bible-graphe' as const,
        raw,
      }
    })
    if (result.source === 'bible-graphe') return result
    return { ...result, source: result.source === 'local' ? 'local' : 'cache' }
  } catch (error) {
    grapheFailedHard = !isNotFoundFailure(error)
    logLookupIssue('lookup_passage', 'bible-graphe', error, { reference: display })
  }

  let localFailedHard = false
  try {
    const local = await fns.localPassage(display)
    if (local) {
      return {
        reference: local.reference,
        quote: local.quote,
        sourceUrl: local.sourceUrl,
        source: 'local',
        raw: local.text,
      }
    }
  } catch (error) {
    localFailedHard = true
    logLookupIssue('lookup_passage', 'local', error, { reference: display })
  }

  const ready = await localSourceReady()
  throwIfSourcesDown(grapheFailedHard, localFailedHard, ready)
  throw new ScriptureNotFoundError()
}

export async function lookupWord(query: string, lang?: 'he' | 'gr'): Promise<WordLookup> {
  let grapheFailedHard = false
  try {
    const result = await cached('lookup_word', lang ? { query, lang } : { query }, async () => {
      const raw = await fns.grapheWord(query, lang)
      const parsed = parseWordResult(raw, query, lang)
      if (!parsed) throw new ScriptureNotFoundError('Bible Graphe word lookup could not be parsed')
      return parsed
    })
    return result
  } catch (error) {
    grapheFailedHard = !isNotFoundFailure(error)
    logLookupIssue('lookup_word', 'bible-graphe', error, { query, lang })
  }

  let localFailedHard = false
  try {
    const local = await fns.localWord(query, lang)
    if (local) {
      return {
        strongs: local.strongs,
        lemma: local.lemma,
        transliteration: local.transliteration,
        gloss: local.gloss,
        definition: local.definition,
        language: local.language,
        sourceUrl: local.sourceUrl,
        source: 'local',
        raw: local.text,
      }
    }
  } catch (error) {
    localFailedHard = true
    logLookupIssue('lookup_word', 'local', error, { query, lang })
  }

  const ready = await localSourceReady()
  throwIfSourcesDown(grapheFailedHard, localFailedHard, ready)
  throw new ScriptureNotFoundError('Lexicon entry was not found.')
}

export async function getCrossReferences(
  reference: string,
  kind: 'all' | 'quote' | 'parallel' | 'related' = 'all',
  limit = 8,
): Promise<CrossRefLookup[]> {
  const display = verseReferenceForLookup(reference) ?? extractReference(reference)?.display ?? reference.trim()
  let grapheFailedHard = false
  try {
    return await cached(
      'get_cross_references',
      { reference: display, kind, translation: 'kjv', limit },
      async () => {
        const raw = await fns.grapheXrefs(display, kind, limit)
        if (!isKjvHeading(raw)) throw new Error('Bible Graphe cross-references were not KJV')
        return parseCrossRefText(raw)
      },
    )
  } catch (error) {
    grapheFailedHard = !isNotFoundFailure(error)
    logLookupIssue('get_cross_references', 'bible-graphe', error, { reference: display })
  }

  let localFailedHard = false
  try {
    const local = await fns.localXrefs(display, limit)
    if (local) return local
  } catch (error) {
    localFailedHard = true
    logLookupIssue('get_cross_references', 'local', error, { reference: display })
  }

  const ready = await localSourceReady()
  throwIfSourcesDown(grapheFailedHard, localFailedHard, ready)
  return []
}

export async function searchScripture(
  query: string,
  lang: 'en' | 'he' | 'gr' = 'en',
  tier: 'all' | 'exact' | 'similar' | 'related' = 'all',
  limit = 8,
): Promise<PassageLookup[]> {
  let grapheFailedHard = false
  try {
    return await cached(
      'search_scripture',
      { query, lang, translation: 'kjv', tier, limit },
      async () => {
        const raw = await fns.grapheSearch(query, lang, tier, limit)
        if (lang === 'en' && !isKjvHeading(raw)) throw new Error('Bible Graphe search was not KJV')
        return parseSearchText(raw)
      },
    )
  } catch (error) {
    grapheFailedHard = !isNotFoundFailure(error)
    logLookupIssue('search_scripture', 'bible-graphe', error, { query, lang, tier })
  }

  let localFailedHard = false
  try {
    const local = await fns.localSearch(query, limit)
    if (local.length) {
      return local.map((item) => ({
        reference: item.reference,
        quote: item.quote,
        sourceUrl: item.sourceUrl,
        source: 'local' as const,
        raw: item.text,
      }))
    }
  } catch (error) {
    localFailedHard = true
    logLookupIssue('search_scripture', 'local', error, { query })
  }

  const ready = await localSourceReady()
  throwIfSourcesDown(grapheFailedHard, localFailedHard, ready)
  return []
}

function parseCrossRefText(text: string): CrossRefLookup[] {
  const items: CrossRefLookup[] = []
  for (const line of text.split('\n')) {
    const match = line.match(/^\-\s+\*\*(.+?)\*\*.*?[—-]\s+[“"](.+?)[”"]\s+\((https:\/\/www\.biblegraphe\.com[^)]+)\)/)
    if (!match) continue
    items.push({
      reference: match[1].trim(),
      quote: match[2].trim(),
      sourceUrl: match[3].includes('?') ? match[3] : `${match[3]}?t=kjv`,
    })
  }
  return items
}

function parseSearchText(text: string): PassageLookup[] {
  const items: PassageLookup[] = []
  for (const line of text.split('\n')) {
    const match = line.match(/^\-\s+\*\*(.+?)\*\*.*?[—-]\s+[“"](.+?)[”"]\s+\((https:\/\/www\.biblegraphe\.com[^)]+)\)/)
    if (!match) continue
    items.push({
      reference: match[1].trim(),
      quote: match[2].trim(),
      sourceUrl: match[3].includes('t=kjv') ? match[3] : `${match[3]}${match[3].includes('?') ? '&' : '?'}t=kjv`,
      source: 'bible-graphe',
      raw: text,
    })
  }
  return items
}

function sortHebrewThenGreek<T extends { language: 'Hebrew' | 'Greek' }>(symbols: T[]): T[] {
  return [...symbols].sort((a, b) => {
    if (a.language === b.language) return 0
    return a.language === 'Hebrew' ? -1 : 1
  })
}

type SymbolWordHint = {
  name: string
  language: 'Hebrew' | 'Greek'
  strongs: string
  originalWord: string
  transliteration: string
}

async function tryLookupWord(query: string, lang?: 'he' | 'gr'): Promise<WordLookup | null> {
  const trimmed = query.trim()
  if (!trimmed) return null
  try {
    return await lookupWord(trimmed, lang)
  } catch (error) {
    if (isScriptureNotFoundError(error)) return null
    if (isScriptureLookupUnavailableError(error)) throw error
    logLookupIssue('lookup_word', 'bible-graphe', error, { query: trimmed, lang })
    return null
  }
}

function extractStrongsFromText(text: string): string[] {
  const found = new Set<string>()
  const pattern = /\b([HG]\d{1,5})\b/gi
  let match = pattern.exec(text)
  while (match) {
    const strongs = normalizeStrongs(match[1] ?? '')
    if (strongs) found.add(strongs)
    match = pattern.exec(text)
  }
  return Array.from(found)
}

async function lookupMatchingWord(
  query: string,
  lang: 'he' | 'gr',
  symbol: SymbolWordHint,
): Promise<WordLookup | null> {
  const word = await tryLookupWord(query, lang)
  if (!word) return null
  return wordMatchesSymbol(word, symbol) ? word : null
}

async function findWordByEnglishName(symbol: SymbolWordHint, lang: 'he' | 'gr'): Promise<WordLookup | null> {
  const candidates: string[] = []
  const seen = new Set<string>()
  const remember = (strongs: string | null | undefined) => {
    const normalized = strongs ? normalizeStrongs(strongs) : null
    if (!normalized || seen.has(normalized)) return
    seen.add(normalized)
    candidates.push(normalized)
  }

  for (const term of englishSearchTerms(symbol.name)) {
    // lookup_word does not accept English, so search the local lexicon gloss/definition
    // and Bible Graphe KJV scripture search for the English symbol name.
    try {
      const localRows = await fns.localEnglishLexicon(term, lang, 8)
      for (const row of localRows) remember(row.strongs)
    } catch (error) {
      logLookupIssue('lookup_word', 'local', error, { query: term, lang })
    }

    try {
      const passages = await searchScripture(term, 'en', 'all', 8)
      for (const passage of passages) {
        for (const strongs of extractStrongsFromText(passage.raw)) remember(strongs)
      }
    } catch (error) {
      if (isScriptureLookupUnavailableError(error)) {
        logLookupIssue('search_scripture', 'bible-graphe', error, { query: term })
      } else {
        logLookupIssue('search_scripture', 'bible-graphe', error, { query: term })
      }
    }

    for (const strongs of candidates) {
      const word = await tryLookupWord(strongs, lang)
      if (word && meaningRelatesToSymbol(symbol.name, word.gloss, word.definition)) {
        return word
      }
    }
  }

  return null
}

async function verifiedWord(symbol: SymbolWordHint): Promise<WordLookup | null> {
  const lang = langCodeFromLanguage(symbol.language)
  const strongs = normalizeStrongs(symbol.strongs)

  // Bible Graphe decides the Hebrew/Greek word. An AI Strong's number is only a hint:
  // H2919 is dew, not wheat, so a mismatched lookup must not be shown on the card.
  if (strongs) {
    const matched = await lookupMatchingWord(strongs, lang, symbol)
    if (matched) return matched
  }
  if (symbol.originalWord.trim()) {
    const matched = await lookupMatchingWord(symbol.originalWord.trim(), lang, symbol)
    if (matched) return matched
  }
  if (symbol.transliteration.trim()) {
    const matched = await lookupMatchingWord(symbol.transliteration.trim(), lang, symbol)
    if (matched) return matched
  }

  return findWordByEnglishName(symbol, lang)
}

function applyVerifiedWord<T extends SymbolWordHint & { sourceUrl?: string }>(symbol: T, word: WordLookup | null): T {
  if (!word) {
    // Nothing verifiably matched this English symbol, so the card must not show an
    // unverified Hebrew/Greek word or Strong's number from the AI.
    return {
      ...symbol,
      originalWord: '',
      transliteration: '',
      strongs: '',
      sourceUrl: undefined,
    }
  }
  return {
    ...symbol,
    language: word.language,
    originalWord: word.lemma,
    transliteration: word.transliteration || symbol.transliteration,
    strongs: word.strongs,
    sourceUrl: word.sourceUrl,
  }
}

async function tryLookupPassage(reference: string): Promise<PassageLookup | null> {
  try {
    return await lookupPassage(reference)
  } catch (error) {
    if (isScriptureNotFoundError(error)) {
      logLookupIssue('lookup_passage', 'bible-graphe', error, { reference: reference.trim() })
      return null
    }
    throw error
  }
}

async function tryCrossReferences(reference: string, limit = 5): Promise<CrossRefLookup[]> {
  try {
    return await getCrossReferences(reference, 'all', limit)
  } catch (error) {
    if (isScriptureLookupUnavailableError(error)) throw error
    logLookupIssue('get_cross_references', 'bible-graphe', error, { reference: reference.trim() })
    return []
  }
}

async function verifiedScripture(item: ScriptureRef): Promise<ScriptureRef | null> {
  const passage = await tryLookupPassage(item.reference)
  if (!passage) return null
  return {
    reference: passage.reference,
    quote: passage.quote,
    sourceUrl: passage.sourceUrl,
  }
}

async function verifiedSimilar(item: SimilarDream): Promise<SimilarDream | null> {
  const passage = await tryLookupPassage(item.reference)
  if (!passage) return null
  return {
    ...item,
    reference: passage.reference,
    quote: passage.quote,
    sourceUrl: passage.sourceUrl,
  }
}

async function verifyStoryParagraphQuotes(paragraphs: string[]): Promise<string[]> {
  const verified: string[] = []
  for (const paragraph of paragraphs) {
    let next = paragraph
    const refs = findReferencesInText(paragraph)
    for (const item of [...refs].reverse()) {
      // Bible Graphe receives only the Scripture reference, never the dream text.
      const passage = await tryLookupPassage(item.reference)
      if (!passage?.quote) continue
      next = replaceNearestQuote(next, item.index, passage.quote)
    }
    verified.push(next)
  }
  return verified
}

async function verifiedStoryFields(
  paragraphs: string[] | undefined,
  highlights: StoryHighlight[] | undefined,
  symbols: Array<{ name: string; language: 'Hebrew' | 'Greek'; originalWord: string; strongs: string }>,
): Promise<{ storyParagraphs?: string[]; storyHighlights?: StoryHighlight[]; storyText?: string }> {
  if (!hasStoryFormat({ storyParagraphs: paragraphs })) return {}
  const clipped = clipStoryParagraphs(paragraphs ?? [])
  const storyParagraphs = await verifyStoryParagraphQuotes(clipped)
  const storyText = joinStoryParagraphs(storyParagraphs)
  return {
    storyParagraphs,
    storyHighlights: alignStoryHighlights(highlights ?? [], symbols, storyText),
    storyText,
  }
}

export async function verifySeekerMapping(result: SeekerResult): Promise<SeekerResult> {
  const symbols: SeekerSymbol[] = []
  for (const symbol of result.symbols) {
    const word = await verifiedWord(symbol)
    symbols.push(applyVerifiedWord(symbol, word))
  }

  const similarDreams: SimilarDream[] = []
  for (const item of result.similarDreams ?? []) {
    const verified = await verifiedSimilar(item)
    if (!verified) continue
    similarDreams.push(verified)
    await tryCrossReferences(verified.reference, 5)
  }

  const sorted = sortHebrewThenGreek(symbols)
  const story = await verifiedStoryFields(result.storyParagraphs, result.storyHighlights, sorted)

  return {
    ...result,
    overview: story.storyText ?? result.overview,
    symbols: sorted,
    similarDreams,
    storyParagraphs: story.storyParagraphs,
    storyHighlights: story.storyHighlights,
  }
}

export async function verifyDiscipleMapping(result: DiscipleResult): Promise<DiscipleResult> {
  const anchor = await tryLookupPassage(result.scriptureAnchor)
  const related = anchor ? await tryCrossReferences(anchor.reference, 5) : []
  if (anchor?.quote) {
    await searchScripture(anchor.reference, 'en', 'exact', 3).catch((error) => {
      logLookupIssue('search_scripture', 'bible-graphe', error, { reference: anchor.reference })
      return []
    })
  }

  const symbols: DiscipleSymbol[] = []
  for (const symbol of result.symbols) {
    const word = await verifiedWord(symbol)
    const scriptures: ScriptureRef[] = []
    for (const scripture of symbol.scriptures) {
      const verified = await verifiedScripture(scripture)
      if (verified) scriptures.push(verified)
    }
    symbols.push({
      ...applyVerifiedWord(symbol, word),
      scriptures,
    })
  }

  const similarDreams: SimilarDream[] = []
  for (const item of result.similarDreams ?? []) {
    const verified = await verifiedSimilar(item)
    if (verified) similarDreams.push(verified)
  }

  const sorted = sortHebrewThenGreek(symbols)
  const story = await verifiedStoryFields(result.storyParagraphs, result.storyHighlights, sorted)

  return {
    ...result,
    scriptureAnchor: anchor?.reference ?? result.scriptureAnchor,
    scriptureAnchorQuote: anchor?.quote,
    scriptureAnchorUrl: anchor?.sourceUrl,
    relatedPassages: related.slice(0, 3),
    interpretation: story.storyText ?? result.interpretation,
    symbols: sorted,
    similarDreams,
    storyParagraphs: story.storyParagraphs,
    storyHighlights: story.storyHighlights,
  }
}

export function languageRank(language: string): number {
  return language === 'Hebrew' ? 0 : 1
}

export { languageFromStrongs }
