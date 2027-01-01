import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { gunzipSync } from 'node:zlib'
import { BIBLE_BOOKS, cleanVerseText, parseReference } from './bible-refs'

export type KjvVerse = {
  bookCode: string
  bookName: string
  chapter: number
  verse: number
  reference: string
  text: string
}

type CorpusRow = [string, number, number, string]

const BOOK_NAME = new Map(BIBLE_BOOKS.map((book) => [book.vpl, book.vpl === 'PSA' ? 'Psalm' : book.name]))

let cached: KjvVerse[] | null = null
let byKey: Map<string, KjvVerse> | null = null

function corpusPath(): string {
  const candidates = [
    path.join(process.cwd(), 'data', 'kjv-vpl.json.gz'),
    path.join(process.cwd(), '..', 'data', 'kjv-vpl.json.gz'),
  ]
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate
  }
  throw new Error('The bundled King James Version text is missing.')
}

function verseKey(bookCode: string, chapter: number, verse: number): string {
  return `${bookCode}:${chapter}:${verse}`
}

function loadCorpus(): KjvVerse[] {
  if (cached) return cached
  const raw = gunzipSync(readFileSync(corpusPath())).toString('utf8')
  const rows = JSON.parse(raw) as CorpusRow[]
  cached = rows.map(([bookCode, chapter, verse, text]) => {
    const bookName = BOOK_NAME.get(bookCode) ?? bookCode
    return {
      bookCode,
      bookName,
      chapter,
      verse,
      reference: `${bookName} ${chapter}:${verse}`,
      text: cleanVerseText(text),
    }
  })
  byKey = new Map(cached.map((item) => [verseKey(item.bookCode, item.chapter, item.verse), item]))
  return cached
}

export function kjvVerses(): KjvVerse[] {
  return loadCorpus()
}

export function kjvVerseByReference(reference: string): KjvVerse | null {
  loadCorpus()
  const parsed = parseReference(reference)
  if (!parsed || parsed.startVerse == null) return null
  return byKey?.get(verseKey(parsed.book.vpl, parsed.startChapter, parsed.startVerse)) ?? null
}

export function kjvCorpusSize(): number {
  return loadCorpus().length
}
