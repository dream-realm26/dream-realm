import { PDFDocument, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import {
  MAPPING_FORM_DISCLAIMER,
  ONE_TIME_NOT_SAVED_NOTICE,
  POSSIBLE_MEANINGS_DISCLAIMER,
  storySectionTitle,
  type OneTimeMappingPayload,
} from './one-time-mapping'
import { storyPlainText } from './story-mapping'
import type { DiscipleSymbol } from './types'

export type MappingPdfFonts = {
  regular: Uint8Array
  bold: Uint8Array
  hebrew: Uint8Array
}

const PAGE_WIDTH = 612
const PAGE_HEIGHT = 792
const MARGIN = 54
const TEXT = rgb(0.12, 0.12, 0.12)
const GOLD = rgb(0.29, 0.22, 0.08)
const RULE = rgb(0.42, 0.32, 0.12)

export async function buildOneTimeMappingPdf(
  payload: OneTimeMappingPayload,
  fonts: MappingPdfFonts,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.registerFontkit(fontkit)
  doc.setTitle(`Dream Mapping: ${payload.result.title}`)
  doc.setAuthor('Dream Realm')
  doc.setSubject('Dream Mapping')
  const regular = await doc.embedFont(fonts.regular, { subset: true })
  const bold = await doc.embedFont(fonts.bold, { subset: true })
  const hebrew = await doc.embedFont(fonts.hebrew, { subset: true })
  const writer = new PdfWriter(doc, { regular, bold, hebrew })

  writer.kicker('DREAM REALM')
  writer.heading('Dream Mapping')
  writer.notice(ONE_TIME_NOT_SAVED_NOTICE)
  writer.heading(`Mapping: ${payload.result.title}`, 16)
  if (payload.dreamDate) writer.paragraph(`Dream date: ${payload.dreamDate}`)
  writer.paragraph(`Mapped on: ${payload.createdAt.slice(0, 10)}`)
  if (payload.result.scriptureAnchor) {
    const quote = payload.result.scriptureAnchorQuote ? ` — ${payload.result.scriptureAnchorQuote}` : ''
    writer.paragraph(`Scripture Anchor: ${payload.result.scriptureAnchor}${quote}`)
  }

  writer.section('YOUR DREAM')
  writer.paragraph(payload.dream)

  writer.section('SYMBOLS')
  for (const symbol of payload.result.symbols) {
    writer.symbolCard(symbol)
  }

  const scriptures = payload.result.symbols.flatMap((symbol) => symbol.scriptures)
  if (scriptures.length) {
    writer.section('SCRIPTURE REFERENCES')
    for (const item of scriptures) writer.paragraph(`${item.reference} — ${item.quote}`)
  }
  if (payload.result.relatedPassages?.length) {
    writer.section('RELATED PASSAGES')
    for (const item of payload.result.relatedPassages) writer.paragraph(`${item.reference} — ${item.quote}`)
  }
  if (payload.result.similarDreams?.length) {
    writer.section('SIMILAR DREAMS IN SCRIPTURE')
    for (const item of payload.result.similarDreams.slice(0, 3)) {
      writer.paragraph(`${item.reference} — ${item.quote}`)
      if (item.connection) writer.paragraph(item.connection)
    }
  }
  if (payload.result.prayer?.trim()) {
    writer.section('A PRAYER TO REFLECT ON')
    writer.paragraph(payload.result.prayer.trim())
  }

  writer.section(storySectionTitle(payload.result))
  writer.paragraph(POSSIBLE_MEANINGS_DISCLAIMER)
  writer.paragraph(storyPlainText(payload.result))
  writer.section('Disclaimer')
  writer.paragraph(MAPPING_FORM_DISCLAIMER)
  writer.paragraph('Strong’s numbers from the Hebrew and Greek originals. For study and reflection only.')

  return doc.save()
}

class PdfWriter {
  private page: PDFPage
  private y: number
  private readonly doc: PDFDocument
  private readonly fonts: { regular: PDFFont; bold: PDFFont; hebrew: PDFFont }

  constructor(doc: PDFDocument, fonts: { regular: PDFFont; bold: PDFFont; hebrew: PDFFont }) {
    this.doc = doc
    this.fonts = fonts
    this.page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
    this.y = PAGE_HEIGHT - MARGIN
  }

  kicker(text: string) {
    this.drawWrapped(text, this.fonts.bold, 11, GOLD, 16)
    this.y -= 6
  }

  heading(text: string, size = 20) {
    this.drawWrapped(text, this.fonts.bold, size, TEXT, size + 6)
    this.y -= 6
  }

  section(text: string) {
    this.y -= 10
    this.drawWrapped(text, this.fonts.bold, 12, GOLD, 18)
    this.page.drawLine({
      start: { x: MARGIN, y: this.y + 8 },
      end: { x: PAGE_WIDTH - MARGIN, y: this.y + 8 },
      thickness: 0.6,
      color: RULE,
    })
    this.y -= 4
  }

  notice(text: string) {
    this.drawWrapped(text, this.fonts.bold, 11, TEXT, 16)
    this.y -= 8
  }

  paragraph(text: string) {
    this.drawWrapped(text, this.fonts.regular, 11, TEXT, 16)
    this.y -= 6
  }

  symbolCard(symbol: DiscipleSymbol) {
    this.drawWrapped(symbol.name.toUpperCase(), this.fonts.bold, 12, TEXT, 16)
    if (symbol.strongs.trim() && symbol.originalWord.trim()) {
      this.drawWrapped(
        `${symbol.language}: ${symbol.originalWord} (${symbol.transliteration})`,
        this.fonts.regular,
        11,
        TEXT,
        16,
      )
      this.drawWrapped(`Strong’s: ${symbol.strongs}`, this.fonts.regular, 11, TEXT, 16)
    }
    if (symbol.meaning) this.paragraph(symbol.meaning)
    for (const item of symbol.scriptures) this.paragraph(`${item.reference} — ${item.quote}`)
    this.y -= 4
  }

  private drawWrapped(text: string, font: PDFFont, size: number, color: ReturnType<typeof rgb>, lineHeight: number) {
    const maxWidth = PAGE_WIDTH - MARGIN * 2
    const paragraphs = text.replace(/\r/g, '').split('\n')
    for (const paragraph of paragraphs) {
      const lines = wrapMixed(paragraph, maxWidth, size, this.fonts)
      if (lines.length === 0) {
        this.ensureSpace(lineHeight)
        this.y -= lineHeight
        continue
      }
      for (const line of lines) {
        this.ensureSpace(lineHeight)
        this.drawMixedLine(line, MARGIN, this.y, size, color)
        this.y -= lineHeight
      }
    }
  }

  private drawMixedLine(
    runs: TextRun[],
    x: number,
    y: number,
    size: number,
    color: ReturnType<typeof rgb>,
  ) {
    let cursor = x
    for (const run of runs) {
      const font = run.hebrew ? this.fonts.hebrew : run.bold ? this.fonts.bold : this.fonts.regular
      const text = run.hebrew ? reverseHebrew(run.text) : run.text
      this.page.drawText(text, { x: cursor, y, size, font, color })
      cursor += font.widthOfTextAtSize(text, size)
    }
  }

  private ensureSpace(needed: number) {
    if (this.y - needed >= MARGIN) return
    this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
    this.y = PAGE_HEIGHT - MARGIN
  }
}

type TextRun = { text: string; hebrew: boolean; bold?: boolean }

function wrapMixed(
  text: string,
  maxWidth: number,
  size: number,
  fonts: { regular: PDFFont; bold: PDFFont; hebrew: PDFFont },
): TextRun[][] {
  const words = splitWords(text)
  const lines: TextRun[][] = []
  let current: TextRun[] = []
  let width = 0

  const pushLine = () => {
    if (current.length) lines.push(current)
    current = []
    width = 0
  }

  for (const word of words) {
    const runs = splitRuns(word)
    const wordWidth = runsWidth(runs, size, fonts)
    const spacer = current.length ? fonts.regular.widthOfTextAtSize(' ', size) : 0
    if (current.length && width + spacer + wordWidth > maxWidth) pushLine()
    if (current.length) {
      current.push({ text: ' ', hebrew: false })
      width += spacer
    }
    if (wordWidth > maxWidth) {
      for (const piece of breakLongWord(word, maxWidth, size, fonts)) {
        if (current.length) pushLine()
        current.push(...piece)
        pushLine()
      }
      continue
    }
    current.push(...runs)
    width += wordWidth
  }
  pushLine()
  return lines
}

function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean)
}

function splitRuns(text: string): TextRun[] {
  const runs: TextRun[] = []
  let buffer = ''
  let hebrew: boolean | null = null
  for (const char of text) {
    const nextHebrew = isHebrewChar(char)
    if (hebrew === null) {
      hebrew = nextHebrew
      buffer = char
      continue
    }
    if (nextHebrew === hebrew) {
      buffer += char
      continue
    }
    runs.push({ text: buffer, hebrew })
    buffer = char
    hebrew = nextHebrew
  }
  if (buffer) runs.push({ text: buffer, hebrew: Boolean(hebrew) })
  return runs
}

function runsWidth(
  runs: TextRun[],
  size: number,
  fonts: { regular: PDFFont; hebrew: PDFFont },
): number {
  return runs.reduce((sum, run) => {
    const font = run.hebrew ? fonts.hebrew : fonts.regular
    const text = run.hebrew ? reverseHebrew(run.text) : run.text
    return sum + font.widthOfTextAtSize(text, size)
  }, 0)
}

function breakLongWord(
  word: string,
  maxWidth: number,
  size: number,
  fonts: { regular: PDFFont; hebrew: PDFFont },
): TextRun[][] {
  const pieces: TextRun[][] = []
  let current = ''
  for (const char of word) {
    const next = current + char
    if (current && runsWidth(splitRuns(next), size, fonts) > maxWidth) {
      pieces.push(splitRuns(current))
      current = char
    } else {
      current = next
    }
  }
  if (current) pieces.push(splitRuns(current))
  return pieces
}

function isHebrewChar(char: string): boolean {
  const code = char.codePointAt(0) ?? 0
  return code >= 0x0590 && code <= 0x05ff
}

function reverseHebrew(text: string): string {
  const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('he', { granularity: 'grapheme' }) : null
  const parts = segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text)
  return parts.reverse().join('')
}
