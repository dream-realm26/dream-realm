import {
  LEGACY_POSSIBLE_MEANINGS_TITLE,
  STORY_SECTION_TITLE,
} from './interpretation-style'
import { hasStoryFormat, storyPlainText } from './story-mapping'
import type { DiscipleResult, DiscipleSymbol, RelatedPassage, ScriptureRef, SimilarDream } from './types'

export const ONE_TIME_NOT_SAVED_NOTICE =
  'This Dream Mapping is not saved on the site. The only ways to keep it are to email it or download the PDF file.'

export const MAPPING_FORM_DISCLAIMER =
  'This mapping is for reflection only. It is not advice, counseling, or prophecy. Seek prayer and biblical or spiritual counsel. Dream Realm is for adults 18 and older.'

export const POSSIBLE_MEANINGS_DISCLAIMER =
  'These are only possible suggestions for prayerful reflection. They are not advice, counseling, or a final word on your dream. Please seek the Lord in prayer and biblical, spiritual counsel.'

export const EMAIL_UNAVAILABLE_MESSAGE =
  "Email isn't set up yet. You can still download the PDF to keep this mapping."

export const EMAIL_SENT_MESSAGE = 'Your Dream Mapping was sent. Check that inbox, including spam, if you do not see it soon.'

export const EMAIL_RATE_LIMIT_MESSAGE = 'Please wait before sending this mapping again.'

export const EMAIL_INVALID_MESSAGE = 'Please enter a valid email address.'

export const MAPPING_EMAIL_BODY_MAX_BYTES = 200_000
export const MAPPING_EMAIL_PER_RESULT = 3
export const MAPPING_EMAIL_PER_IP_DAY = 10

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_EMAIL_LENGTH = 254
const MAX_DREAM_LENGTH = 4000
const MAX_SHORT = 400
const MAX_MEDIUM = 4000
const MAX_SYMBOLS = 24
const MAX_SCRIPTURES = 12
const MAX_LIST = 12

export type OneTimeMappingPayload = {
  dream: string
  dreamDate?: string
  createdAt: string
  result: DiscipleResult
}

export function mappingPdfFilename(dreamDate?: string, createdAt?: string): string {
  const day = storedDay(dreamDate) || storedDay(createdAt?.slice(0, 10)) || storedDay(new Date().toISOString().slice(0, 10))
  return `dream-mapping-${day}.pdf`
}

export function isValidEmailAddress(value: string): boolean {
  const email = value.trim()
  if (!email || email.length > MAX_EMAIL_LENGTH) return false
  if (email.includes('..') || email.startsWith('.') || email.endsWith('.')) return false
  return EMAIL_PATTERN.test(email)
}

export function storySectionTitle(result: DiscipleResult): string {
  return hasStoryFormat(result) ? STORY_SECTION_TITLE : LEGACY_POSSIBLE_MEANINGS_TITLE
}

export function parseOneTimeMappingPayload(input: unknown): OneTimeMappingPayload | null {
  if (!input || typeof input !== 'object') return null
  const body = input as Record<string, unknown>
  const dream = clip(body.dream, MAX_DREAM_LENGTH)
  const createdAt = clip(body.createdAt, 40) || new Date().toISOString()
  const dreamDate = storedDay(typeof body.dreamDate === 'string' ? body.dreamDate : '')
  const result = parseDiscipleResult(body.result)
  if (!dream || !result) return null
  return { dream, dreamDate: dreamDate || undefined, createdAt, result }
}

export function mappingPlainText(payload: OneTimeMappingPayload): string {
  const { dream, dreamDate, createdAt, result } = payload
  const lines: string[] = [
    'Dream Realm',
    'Dream Mapping',
    '',
    ONE_TIME_NOT_SAVED_NOTICE,
    '',
    `Mapping: ${result.title}`,
  ]
  if (dreamDate) lines.push(`Dream date: ${dreamDate}`)
  lines.push(`Mapped on: ${createdAt.slice(0, 10)}`)
  if (result.scriptureAnchor) {
    lines.push(
      `Scripture Anchor: ${result.scriptureAnchor}${result.scriptureAnchorQuote ? ` — ${result.scriptureAnchorQuote}` : ''}`,
    )
  }
  lines.push('', 'YOUR DREAM', dream, '', 'SYMBOLS')
  for (const symbol of result.symbols) {
    lines.push('', symbol.name.toUpperCase())
    const language = languageLine(symbol)
    if (language) lines.push(language)
    if (symbol.strongs.trim() && symbol.originalWord.trim()) lines.push(`Strong’s: ${symbol.strongs}`)
    if (symbol.meaning) lines.push(symbol.meaning)
    for (const item of symbol.scriptures) {
      lines.push(`${item.reference} — ${item.quote}`)
    }
  }
  const scriptures = result.symbols.flatMap((symbol) => symbol.scriptures)
  if (scriptures.length) {
    lines.push('', 'SCRIPTURE REFERENCES')
    for (const item of scriptures) lines.push(`${item.reference} — ${item.quote}`)
  }
  if (result.relatedPassages?.length) {
    lines.push('', 'RELATED PASSAGES')
    for (const item of result.relatedPassages) lines.push(`${item.reference} — ${item.quote}`)
  }
  if (result.similarDreams?.length) {
    lines.push('', 'SIMILAR DREAMS IN SCRIPTURE')
    for (const item of result.similarDreams.slice(0, 3)) {
      lines.push(`${item.reference} — ${item.quote}`)
      if (item.connection) lines.push(item.connection)
    }
  }
  if (result.prayer?.trim()) {
    lines.push('', 'A PRAYER TO REFLECT ON', result.prayer.trim())
  }
  lines.push('', storySectionTitle(result), POSSIBLE_MEANINGS_DISCLAIMER, storyPlainText(result))
  lines.push('', 'Disclaimer', MAPPING_FORM_DISCLAIMER)
  lines.push('', 'Strong’s numbers from the Hebrew and Greek originals. For study and reflection only.')
  return lines.join('\n')
}

export function mappingEmailHtml(payload: OneTimeMappingPayload): string {
  const { dream, dreamDate, createdAt, result } = payload
  const blocks: string[] = [
    `<p style="color:#8a7344;letter-spacing:0.08em;text-transform:uppercase;font-size:13px;margin:0 0 8px">Dream Realm</p>`,
    `<h1 style="font-size:22px;margin:0 0 12px">Dream Mapping</h1>`,
    `<p style="background:#f6f0e4;border:1px solid #c9b896;padding:12px 14px"><strong>${escapeHtml(ONE_TIME_NOT_SAVED_NOTICE)}</strong></p>`,
    `<h2 style="font-size:20px;margin:20px 0 8px">Mapping: ${escapeHtml(result.title)}</h2>`,
  ]
  if (dreamDate) blocks.push(`<p>Dream date: ${escapeHtml(dreamDate)}</p>`)
  blocks.push(`<p>Mapped on: ${escapeHtml(createdAt.slice(0, 10))}</p>`)
  if (result.scriptureAnchor) {
    blocks.push(
      `<p>Scripture Anchor: ${escapeHtml(result.scriptureAnchor)}${
        result.scriptureAnchorQuote ? ` — ${escapeHtml(result.scriptureAnchorQuote)}` : ''
      }</p>`,
    )
  }
  blocks.push(`<h3>YOUR DREAM</h3><p>${escapeHtml(dream).replace(/\n/g, '<br>')}</p>`)
  blocks.push('<h3>SYMBOLS</h3>')
  for (const symbol of result.symbols) {
    blocks.push(`<div style="border:1px solid #c9b896;padding:12px 14px;margin:0 0 12px">`)
    blocks.push(`<p style="margin:0 0 6px"><strong>${escapeHtml(symbol.name.toUpperCase())}</strong></p>`)
    const language = languageLine(symbol)
    if (language) blocks.push(`<p style="margin:0 0 4px">${escapeHtml(language)}</p>`)
    if (symbol.strongs.trim() && symbol.originalWord.trim()) {
      blocks.push(`<p style="margin:0 0 4px">Strong’s: ${escapeHtml(symbol.strongs)}</p>`)
    }
    if (symbol.meaning) blocks.push(`<p style="margin:0 0 8px">${escapeHtml(symbol.meaning)}</p>`)
    if (symbol.scriptures.length) {
      blocks.push('<ul>')
      for (const item of symbol.scriptures) {
        blocks.push(`<li><strong>${escapeHtml(item.reference)}</strong> — ${escapeHtml(item.quote)}</li>`)
      }
      blocks.push('</ul>')
    }
    blocks.push('</div>')
  }
  const scriptures = result.symbols.flatMap((symbol) => symbol.scriptures)
  if (scriptures.length) {
    blocks.push('<h3>SCRIPTURE REFERENCES</h3><ul>')
    for (const item of scriptures) {
      blocks.push(`<li><strong>${escapeHtml(item.reference)}</strong> — ${escapeHtml(item.quote)}</li>`)
    }
    blocks.push('</ul>')
  }
  if (result.relatedPassages?.length) {
    blocks.push('<h3>RELATED PASSAGES</h3><ul>')
    for (const item of result.relatedPassages) {
      blocks.push(`<li><strong>${escapeHtml(item.reference)}</strong> — ${escapeHtml(item.quote)}</li>`)
    }
    blocks.push('</ul>')
  }
  if (result.similarDreams?.length) {
    blocks.push('<h3>SIMILAR DREAMS IN SCRIPTURE</h3>')
    for (const item of result.similarDreams.slice(0, 3)) {
      blocks.push(`<p><strong>${escapeHtml(item.reference)}</strong> — ${escapeHtml(item.quote)}</p>`)
      if (item.connection) blocks.push(`<p>${escapeHtml(item.connection)}</p>`)
    }
  }
  if (result.prayer?.trim()) {
    blocks.push(`<h3>A PRAYER TO REFLECT ON</h3><p>${escapeHtml(result.prayer.trim())}</p>`)
  }
  blocks.push(`<h3>${escapeHtml(storySectionTitle(result))}</h3>`)
  blocks.push(`<p><em>${escapeHtml(POSSIBLE_MEANINGS_DISCLAIMER)}</em></p>`)
  blocks.push(`<p>${escapeHtml(storyPlainText(result)).replace(/\n/g, '<br>')}</p>`)
  blocks.push(`<h3>Disclaimer</h3><p>${escapeHtml(MAPPING_FORM_DISCLAIMER)}</p>`)
  blocks.push('<p>Strong’s numbers from the Hebrew and Greek originals. For study and reflection only.</p>')
  return `<div style="font-family:Georgia,serif;color:#1a1a1a;line-height:1.6">${blocks.join('')}</div>`
}

function languageLine(symbol: DiscipleSymbol): string {
  if (!symbol.strongs.trim() || !symbol.originalWord.trim()) return ''
  return `${symbol.language}: ${symbol.originalWord} (${symbol.transliteration})`
}

function parseDiscipleResult(input: unknown): DiscipleResult | null {
  if (!input || typeof input !== 'object') return null
  const raw = input as Record<string, unknown>
  const title = clip(raw.title, MAX_SHORT)
  const interpretation = clip(raw.interpretation, MAX_MEDIUM)
  const scriptureAnchor = clip(raw.scriptureAnchor, MAX_SHORT)
  const symbols = Array.isArray(raw.symbols) ? raw.symbols.map(parseSymbol).filter(Boolean).slice(0, MAX_SYMBOLS) : []
  if (!title || symbols.length === 0) return null
  const result: DiscipleResult = {
    tier: 'one-time',
    title,
    scriptureAnchor,
    interpretation,
    highlightWords: stringList(raw.highlightWords, 40, 80),
    symbols: symbols as DiscipleSymbol[],
  }
  const quote = clip(raw.scriptureAnchorQuote, MAX_MEDIUM)
  if (quote) result.scriptureAnchorQuote = quote
  const anchorUrl = safeSourceUrl(raw.scriptureAnchorUrl)
  if (anchorUrl) result.scriptureAnchorUrl = anchorUrl
  const related = Array.isArray(raw.relatedPassages)
    ? raw.relatedPassages.map(parseScripture).filter(Boolean).slice(0, MAX_LIST)
    : []
  if (related.length) result.relatedPassages = related as RelatedPassage[]
  const similar = Array.isArray(raw.similarDreams)
    ? raw.similarDreams.map(parseSimilar).filter(Boolean).slice(0, 3)
    : []
  if (similar.length) result.similarDreams = similar as SimilarDream[]
  const prayer = clip(raw.prayer, MAX_MEDIUM)
  if (prayer) result.prayer = prayer
  const paragraphs = stringList(raw.storyParagraphs, 8, MAX_MEDIUM)
  if (paragraphs.length) result.storyParagraphs = paragraphs
  if (Array.isArray(raw.storyHighlights)) {
    result.storyHighlights = raw.storyHighlights
      .map((item) => {
        if (!item || typeof item !== 'object') return null
        const row = item as Record<string, unknown>
        const word = clip(row.word, 80)
        const originalWord = clip(row.originalWord, 80)
        if (!word) return null
        return { word, originalWord }
      })
      .filter((item): item is { word: string; originalWord: string } => Boolean(item))
      .slice(0, 12)
  }
  return result
}

function parseSymbol(input: unknown): DiscipleSymbol | null {
  if (!input || typeof input !== 'object') return null
  const raw = input as Record<string, unknown>
  const name = clip(raw.name, MAX_SHORT)
  if (!name) return null
  const language = raw.language === 'Greek' ? 'Greek' : 'Hebrew'
  const scriptures = Array.isArray(raw.scriptures)
    ? raw.scriptures.map(parseScripture).filter(Boolean).slice(0, MAX_SCRIPTURES)
    : []
  const symbol: DiscipleSymbol = {
    name,
    language,
    originalWord: clip(raw.originalWord, 80),
    transliteration: clip(raw.transliteration, 80),
    strongs: clip(raw.strongs, 20),
    meaning: clip(raw.meaning, MAX_MEDIUM),
    scriptures: scriptures as ScriptureRef[],
  }
  const sourceUrl = safeSourceUrl(raw.sourceUrl)
  if (sourceUrl) symbol.sourceUrl = sourceUrl
  return symbol
}

function parseScripture(input: unknown): ScriptureRef | null {
  if (!input || typeof input !== 'object') return null
  const raw = input as Record<string, unknown>
  const reference = clip(raw.reference, MAX_SHORT)
  const quote = clip(raw.quote, MAX_MEDIUM)
  if (!reference || !quote) return null
  const item: ScriptureRef = { reference, quote }
  const sourceUrl = safeSourceUrl(raw.sourceUrl)
  if (sourceUrl) item.sourceUrl = sourceUrl
  return item
}

function parseSimilar(input: unknown): SimilarDream | null {
  if (!input || typeof input !== 'object') return null
  const raw = input as Record<string, unknown>
  const reference = clip(raw.reference, MAX_SHORT)
  const quote = clip(raw.quote, MAX_MEDIUM)
  if (!reference || !quote) return null
  const item: SimilarDream = {
    reference,
    quote,
    connection: clip(raw.connection, MAX_MEDIUM),
  }
  const sourceUrl = safeSourceUrl(raw.sourceUrl)
  if (sourceUrl) item.sourceUrl = sourceUrl
  return item
}

function stringList(input: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(input)) return []
  return input.map((item) => clip(item, maxLen)).filter(Boolean).slice(0, maxItems)
}

function clip(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\u0000/g, '').trim().slice(0, max)
}

function storedDay(value: string | undefined): string {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
}

function safeSourceUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return undefined
    if (url.hostname !== 'www.biblegraphe.com' && url.hostname !== 'biblegraphe.com') return undefined
    return url.toString()
  } catch {
    return undefined
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
