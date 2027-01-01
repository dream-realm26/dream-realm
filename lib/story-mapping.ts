import { STORY_CLOSING } from './interpretation-style'
import { BIBLE_BOOKS, parseReference } from './bible-refs'
import { stemEnglishToken } from './bible-word-match'
import type { StoryHighlight } from './types'

export type StorySymbol = {
  name: string
  language: 'Hebrew' | 'Greek'
  originalWord: string
  strongs: string
}

export type StoryPart = {
  text: string
  highlight: boolean
  originalWord?: string
}

const MAX_STORY_PARAGRAPHS = 5
const MAX_STORY_HIGHLIGHTS = 12
const ORIGINAL_SCRIPT = /[\u0370-\u03FF\u0590-\u05FF]/

export function joinStoryParagraphs(paragraphs: string[]): string {
  return paragraphs.map((paragraph) => paragraph.trim()).filter(Boolean).join('\n\n')
}

export function hasStoryFormat(result: {
  storyParagraphs?: string[] | null
}): boolean {
  return Array.isArray(result.storyParagraphs) && result.storyParagraphs.some((paragraph) => paragraph.trim())
}

export function clipStoryHighlights(highlights: StoryHighlight[]): StoryHighlight[] {
  return highlights
    .map((item) => ({
      word: item.word.trim(),
      originalWord: item.originalWord.trim(),
    }))
    .filter((item) => item.word.length > 1)
    .slice(0, MAX_STORY_HIGHLIGHTS)
}

export function stripStoryClutter(text: string): string {
  return text
    .replace(/\s*\((?:H|G)\d{1,5}\)/gi, '')
    .replace(/\b[HG]\d{1,5}\b/g, '')
    .replace(/\s*\(([^)]*[\u0370-\u03FF\u0590-\u05FF][^)]*)\)/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function replaceOutsideQuotes(text: string, replace: (chunk: string) => string): string {
  return text
    .split(/("[^"]*"|“[^”]*”)/g)
    .map((part) => (/^("[^"]*"|“[^”]*”)$/.test(part) ? part : replace(part)))
    .join('')
}

export function sanitizeMappingOutput(text: string): string {
  return replaceOutsideQuotes(text, (chunk) =>
    chunk
      .replace(/\bopen to multiple interpretations\b/gi, 'open to more than one possible Dream Mapping')
      .replace(/\binterpretations\b/gi, 'Dream Mappings')
      .replace(/\binterpretation\b/gi, 'Dream Mapping')
      .replace(/\binterpreting\b/gi, 'Dream Mapping')
      .replace(/\binterprets\b/gi, 'maps')
      .replace(/\binterpreted\b/gi, 'mapped')
      .replace(/\binterpret\b/gi, 'map')
      .replace(/\bdream readings?\b/gi, 'Dream Mapping')
      .replace(/\bthis reading\b/gi, 'this Dream Mapping'),
  )
}

export function ensureStoryClosing(paragraphs: string[]): string[] {
  const cleaned = paragraphs.map((paragraph) => paragraph.trim()).filter(Boolean)
  if (cleaned.length === 0) return [STORY_CLOSING]
  const joined = cleaned.join(' ')
  if (/prayerful reflection/i.test(joined) && /biblical counsel|trusted biblical counsel/i.test(joined)) {
    return cleaned
  }
  const last = cleaned[cleaned.length - 1] ?? ''
  cleaned[cleaned.length - 1] = `${last} ${STORY_CLOSING}`.trim()
  return cleaned
}

export function clipStoryParagraphs(paragraphs: string[]): string[] {
  const cleaned = paragraphs.map((paragraph) => sanitizeMappingOutput(stripStoryClutter(paragraph))).filter(Boolean)
  if (cleaned.length <= MAX_STORY_PARAGRAPHS) return ensureStoryClosing(cleaned)
  const closing = [...cleaned].reverse().find((paragraph) => /prayerful reflection/i.test(paragraph))
  const head = cleaned.filter((paragraph) => paragraph !== closing).slice(0, closing ? MAX_STORY_PARAGRAPHS - 1 : MAX_STORY_PARAGRAPHS)
  return ensureStoryClosing(closing ? [...head, closing] : head)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function wordsMatch(left: string, right: string): boolean {
  const a = left.trim().toLowerCase()
  const b = right.trim().toLowerCase()
  if (!a || !b) return false
  if (a === b) return true
  if (a.includes(b) || b.includes(a)) return true
  const stemA = stemEnglishToken(left)
  const stemB = stemEnglishToken(right)
  return Boolean(stemA && stemB && stemA === stemB)
}

function verifiedSymbols(symbols: StorySymbol[]): StorySymbol[] {
  return symbols.filter((symbol) => symbol.originalWord.trim() && symbol.strongs.trim())
}

function bestSymbolMatch(word: string, symbols: StorySymbol[]): StorySymbol | undefined {
  const matches = verifiedSymbols(symbols).filter(
    (symbol) =>
      wordsMatch(word, symbol.name) ||
      symbol.name.split(/[^A-Za-z0-9]+/).some((token) => token.length > 2 && wordsMatch(word, token)),
  )
  matches.sort((left, right) => {
    if (left.language === right.language) return 0
    return left.language === 'Hebrew' ? -1 : 1
  })
  return matches[0]
}

export function alignStoryHighlights(
  highlights: StoryHighlight[],
  symbols: StorySymbol[],
  storyText = '',
): StoryHighlight[] {
  const aligned: StoryHighlight[] = []
  const seen = new Set<string>()

  const remember = (word: string, originalWord: string) => {
    const key = word.trim().toLowerCase()
    if (!key || seen.has(key)) return
    seen.add(key)
    aligned.push({ word: word.trim(), originalWord: originalWord.trim() })
  }

  for (const highlight of clipStoryHighlights(highlights)) {
    const match = bestSymbolMatch(highlight.word, symbols)
    remember(highlight.word, match?.originalWord ?? '')
  }

  if (storyText) {
    for (const symbol of verifiedSymbols(symbols)) {
      const already = aligned.some((item) => wordsMatch(item.word, symbol.name) && item.originalWord)
      if (already) continue
      const candidates = [symbol.name, ...symbol.name.split(/[^A-Za-z0-9]+/).filter((token) => token.length > 2)]
      const found = candidates.find((candidate) => new RegExp(`\\b${escapeRegExp(candidate)}\\b`, 'i').test(storyText))
      if (found) remember(found, symbol.originalWord)
    }
  }

  return aligned.slice(0, MAX_STORY_HIGHLIGHTS)
}

function highlightUnquoted(text: string, highlights: Array<{ word: string; originalWord: string }>): StoryPart[] {
  if (!text) return []
  if (highlights.length === 0) return [{ text, highlight: false }]

  const originalByWord = new Map(highlights.map((item) => [item.word.toLowerCase(), item.originalWord]))
  const regex = new RegExp(`\\b(${highlights.map((item) => escapeRegExp(item.word)).join('|')})\\b`, 'gi')
  const parts: StoryPart[] = []
  let last = 0
  let match: RegExpExecArray | null
  while ((match = regex.exec(text))) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), highlight: false })
    const originalWord = originalByWord.get(match[0].toLowerCase()) || undefined
    parts.push({ text: match[0], highlight: true, originalWord })
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), highlight: false })
  return parts
}

export function highlightStory(text: string, highlights: StoryHighlight[]): StoryPart[] {
  const usable = highlights
    .map((item) => ({
      word: item.word.trim(),
      originalWord: ORIGINAL_SCRIPT.test(item.originalWord) ? item.originalWord.trim() : '',
    }))
    .filter((item) => item.word.length > 1)
    .sort((left, right) => right.word.length - left.word.length)

  if (usable.length === 0) return [{ text, highlight: false }]

  return text
    .split(/("[^"]*"|“[^”]*”)/g)
    .flatMap((part) => (/^("[^"]*"|“[^”]*”)$/.test(part) ? [{ text: part, highlight: false }] : highlightUnquoted(part, usable)))
}

export function findReferencesInText(text: string): Array<{ reference: string; index: number }> {
  const names = BIBLE_BOOKS.flatMap((book) => [book.name, ...book.aliases.filter((alias) => alias.length > 2)])
    .sort((left, right) => right.length - left.length)
    .map(escapeRegExp)
  const pattern = new RegExp(`\\b((?:[1-3]\\s+)?(?:${names.join('|')}))\\s+(\\d+):(\\d+)`, 'gi')
  const found: Array<{ reference: string; index: number }> = []
  let match: RegExpExecArray | null
  while ((match = pattern.exec(text))) {
    const parsed = parseReference(match[0])
    if (parsed) found.push({ reference: parsed.display, index: match.index })
  }
  return found
}

export function replaceNearestQuote(paragraph: string, refIndex: number, quote: string): string {
  const windowStart = Math.max(0, refIndex - 240)
  const windowEnd = Math.min(paragraph.length, refIndex + 240)
  const window = paragraph.slice(windowStart, windowEnd)
  const quoteMatch = /[“"]([^”"]{12,})[”"]/.exec(window)
  if (!quoteMatch || quoteMatch.index == null) return paragraph
  const start = windowStart + quoteMatch.index
  const end = start + quoteMatch[0].length
  const trimmed = quote.trim().replace(/^["“]|["”]$/g, '')
  return `${paragraph.slice(0, start)}"${trimmed}"${paragraph.slice(end)}`
}

export function storyPlainText(result: {
  overview?: string
  interpretation?: string
  storyParagraphs?: string[] | null
}): string {
  if (hasStoryFormat(result)) return joinStoryParagraphs(result.storyParagraphs ?? [])
  return (result.overview ?? result.interpretation ?? '').trim()
}
