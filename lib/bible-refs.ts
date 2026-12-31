export const KJV_TRANSLATION = 'kjv' as const

export type BibleBook = {
  name: string
  aliases: string[]
  vpl: string
  osis: string
  slug: string
  testament: 'ot' | 'nt'
}

export const BIBLE_BOOKS: BibleBook[] = [
  { name: 'Genesis', aliases: ['gen', 'ge', 'gn'], vpl: 'GEN', osis: 'Gen', slug: 'genesis', testament: 'ot' },
  { name: 'Exodus', aliases: ['exo', 'ex', 'exod'], vpl: 'EXO', osis: 'Exod', slug: 'exodus', testament: 'ot' },
  { name: 'Leviticus', aliases: ['lev', 'le', 'lv'], vpl: 'LEV', osis: 'Lev', slug: 'leviticus', testament: 'ot' },
  { name: 'Numbers', aliases: ['num', 'nu', 'nm', 'nb'], vpl: 'NUM', osis: 'Num', slug: 'numbers', testament: 'ot' },
  { name: 'Deuteronomy', aliases: ['deut', 'deu', 'dt'], vpl: 'DEU', osis: 'Deut', slug: 'deuteronomy', testament: 'ot' },
  { name: 'Joshua', aliases: ['josh', 'jos', 'jsh'], vpl: 'JOS', osis: 'Josh', slug: 'joshua', testament: 'ot' },
  { name: 'Judges', aliases: ['judg', 'jdg', 'jg', 'jdgs'], vpl: 'JDG', osis: 'Judg', slug: 'judges', testament: 'ot' },
  { name: 'Ruth', aliases: ['rth', 'ru'], vpl: 'RUT', osis: 'Ruth', slug: 'ruth', testament: 'ot' },
  { name: '1 Samuel', aliases: ['1samuel', '1sam', '1sa', '1sm', 'i samuel', '1st samuel'], vpl: '1SA', osis: '1Sam', slug: '1-samuel', testament: 'ot' },
  { name: '2 Samuel', aliases: ['2samuel', '2sam', '2sa', '2sm', 'ii samuel', '2nd samuel'], vpl: '2SA', osis: '2Sam', slug: '2-samuel', testament: 'ot' },
  { name: '1 Kings', aliases: ['1kings', '1kgs', '1ki', '1kin', 'i kings', '1st kings'], vpl: '1KI', osis: '1Kgs', slug: '1-kings', testament: 'ot' },
  { name: '2 Kings', aliases: ['2kings', '2kgs', '2ki', '2kin', 'ii kings', '2nd kings'], vpl: '2KI', osis: '2Kgs', slug: '2-kings', testament: 'ot' },
  { name: '1 Chronicles', aliases: ['1chronicles', '1chr', '1ch', 'i chronicles', '1st chronicles'], vpl: '1CH', osis: '1Chr', slug: '1-chronicles', testament: 'ot' },
  { name: '2 Chronicles', aliases: ['2chronicles', '2chr', '2ch', 'ii chronicles', '2nd chronicles'], vpl: '2CH', osis: '2Chr', slug: '2-chronicles', testament: 'ot' },
  { name: 'Ezra', aliases: ['ezr'], vpl: 'EZR', osis: 'Ezra', slug: 'ezra', testament: 'ot' },
  { name: 'Nehemiah', aliases: ['neh', 'ne'], vpl: 'NEH', osis: 'Neh', slug: 'nehemiah', testament: 'ot' },
  { name: 'Esther', aliases: ['est', 'esth'], vpl: 'EST', osis: 'Esth', slug: 'esther', testament: 'ot' },
  { name: 'Job', aliases: ['jb'], vpl: 'JOB', osis: 'Job', slug: 'job', testament: 'ot' },
  { name: 'Psalms', aliases: ['psalm', 'ps', 'psa', 'pslm', 'pss'], vpl: 'PSA', osis: 'Ps', slug: 'psalms', testament: 'ot' },
  { name: 'Proverbs', aliases: ['prov', 'pro', 'prv', 'pr'], vpl: 'PRO', osis: 'Prov', slug: 'proverbs', testament: 'ot' },
  { name: 'Ecclesiastes', aliases: ['eccl', 'ecc', 'ec', 'qoh'], vpl: 'ECC', osis: 'Eccl', slug: 'ecclesiastes', testament: 'ot' },
  { name: 'Song of Solomon', aliases: ['song of songs', 'song', 'sos', 'canticles', 'canticle of canticles', 'sol'], vpl: 'SOL', osis: 'Song', slug: 'song-of-solomon', testament: 'ot' },
  { name: 'Isaiah', aliases: ['isa', 'is'], vpl: 'ISA', osis: 'Isa', slug: 'isaiah', testament: 'ot' },
  { name: 'Jeremiah', aliases: ['jer', 'je', 'jr'], vpl: 'JER', osis: 'Jer', slug: 'jeremiah', testament: 'ot' },
  { name: 'Lamentations', aliases: ['lam', 'la'], vpl: 'LAM', osis: 'Lam', slug: 'lamentations', testament: 'ot' },
  { name: 'Ezekiel', aliases: ['ezek', 'eze', 'ezk'], vpl: 'EZE', osis: 'Ezek', slug: 'ezekiel', testament: 'ot' },
  { name: 'Daniel', aliases: ['dan', 'da', 'dn'], vpl: 'DAN', osis: 'Dan', slug: 'daniel', testament: 'ot' },
  { name: 'Hosea', aliases: ['hos', 'ho'], vpl: 'HOS', osis: 'Hos', slug: 'hosea', testament: 'ot' },
  { name: 'Joel', aliases: ['joe', 'jl'], vpl: 'JOE', osis: 'Joel', slug: 'joel', testament: 'ot' },
  { name: 'Amos', aliases: ['amo', 'am'], vpl: 'AMO', osis: 'Amos', slug: 'amos', testament: 'ot' },
  { name: 'Obadiah', aliases: ['obad', 'oba', 'ob'], vpl: 'OBA', osis: 'Obad', slug: 'obadiah', testament: 'ot' },
  { name: 'Jonah', aliases: ['jon', 'jnh'], vpl: 'JON', osis: 'Jonah', slug: 'jonah', testament: 'ot' },
  { name: 'Micah', aliases: ['mic', 'mc'], vpl: 'MIC', osis: 'Mic', slug: 'micah', testament: 'ot' },
  { name: 'Nahum', aliases: ['nah', 'na'], vpl: 'NAH', osis: 'Nah', slug: 'nahum', testament: 'ot' },
  { name: 'Habakkuk', aliases: ['hab', 'hb'], vpl: 'HAB', osis: 'Hab', slug: 'habakkuk', testament: 'ot' },
  { name: 'Zephaniah', aliases: ['zeph', 'zep', 'zp'], vpl: 'ZEP', osis: 'Zeph', slug: 'zephaniah', testament: 'ot' },
  { name: 'Haggai', aliases: ['hag', 'hg'], vpl: 'HAG', osis: 'Hag', slug: 'haggai', testament: 'ot' },
  { name: 'Zechariah', aliases: ['zech', 'zec', 'zc'], vpl: 'ZEC', osis: 'Zech', slug: 'zechariah', testament: 'ot' },
  { name: 'Malachi', aliases: ['mal', 'ml'], vpl: 'MAL', osis: 'Mal', slug: 'malachi', testament: 'ot' },
  { name: 'Matthew', aliases: ['matt', 'mat', 'mt'], vpl: 'MAT', osis: 'Matt', slug: 'matthew', testament: 'nt' },
  { name: 'Mark', aliases: ['mrk', 'mar', 'mk', 'mr'], vpl: 'MAR', osis: 'Mark', slug: 'mark', testament: 'nt' },
  { name: 'Luke', aliases: ['luk', 'lk'], vpl: 'LUK', osis: 'Luke', slug: 'luke', testament: 'nt' },
  { name: 'John', aliases: ['joh', 'jhn', 'jn'], vpl: 'JOH', osis: 'John', slug: 'john', testament: 'nt' },
  { name: 'Acts', aliases: ['act', 'ac'], vpl: 'ACT', osis: 'Acts', slug: 'acts', testament: 'nt' },
  { name: 'Romans', aliases: ['rom', 'ro', 'rm'], vpl: 'ROM', osis: 'Rom', slug: 'romans', testament: 'nt' },
  { name: '1 Corinthians', aliases: ['1corinthians', '1cor', '1co', 'i corinthians', '1st corinthians'], vpl: '1CO', osis: '1Cor', slug: '1-corinthians', testament: 'nt' },
  { name: '2 Corinthians', aliases: ['2corinthians', '2cor', '2co', 'ii corinthians', '2nd corinthians'], vpl: '2CO', osis: '2Cor', slug: '2-corinthians', testament: 'nt' },
  { name: 'Galatians', aliases: ['gal', 'ga'], vpl: 'GAL', osis: 'Gal', slug: 'galatians', testament: 'nt' },
  { name: 'Ephesians', aliases: ['eph', 'ephes'], vpl: 'EPH', osis: 'Eph', slug: 'ephesians', testament: 'nt' },
  { name: 'Philippians', aliases: ['phil', 'php', 'pp'], vpl: 'PHI', osis: 'Phil', slug: 'philippians', testament: 'nt' },
  { name: 'Colossians', aliases: ['col', 'co'], vpl: 'COL', osis: 'Col', slug: 'colossians', testament: 'nt' },
  { name: '1 Thessalonians', aliases: ['1thessalonians', '1thess', '1th', 'i thessalonians', '1st thessalonians'], vpl: '1TH', osis: '1Thess', slug: '1-thessalonians', testament: 'nt' },
  { name: '2 Thessalonians', aliases: ['2thessalonians', '2thess', '2th', 'ii thessalonians', '2nd thessalonians'], vpl: '2TH', osis: '2Thess', slug: '2-thessalonians', testament: 'nt' },
  { name: '1 Timothy', aliases: ['1timothy', '1tim', '1ti', 'i timothy', '1st timothy'], vpl: '1TI', osis: '1Tim', slug: '1-timothy', testament: 'nt' },
  { name: '2 Timothy', aliases: ['2timothy', '2tim', '2ti', 'ii timothy', '2nd timothy'], vpl: '2TI', osis: '2Tim', slug: '2-timothy', testament: 'nt' },
  { name: 'Titus', aliases: ['tit', 'ti'], vpl: 'TIT', osis: 'Titus', slug: 'titus', testament: 'nt' },
  { name: 'Philemon', aliases: ['philem', 'phm', 'pm'], vpl: 'PHM', osis: 'Phlm', slug: 'philemon', testament: 'nt' },
  { name: 'Hebrews', aliases: ['heb'], vpl: 'HEB', osis: 'Heb', slug: 'hebrews', testament: 'nt' },
  { name: 'James', aliases: ['jas', 'jam', 'jm'], vpl: 'JAM', osis: 'Jas', slug: 'james', testament: 'nt' },
  { name: '1 Peter', aliases: ['1peter', '1pet', '1pe', '1pt', 'i peter', '1st peter'], vpl: '1PE', osis: '1Pet', slug: '1-peter', testament: 'nt' },
  { name: '2 Peter', aliases: ['2peter', '2pet', '2pe', '2pt', 'ii peter', '2nd peter'], vpl: '2PE', osis: '2Pet', slug: '2-peter', testament: 'nt' },
  { name: '1 John', aliases: ['1john', '1joh', '1jn', '1jo', 'i john', '1st john'], vpl: '1JO', osis: '1John', slug: '1-john', testament: 'nt' },
  { name: '2 John', aliases: ['2john', '2joh', '2jn', '2jo', 'ii john', '2nd john'], vpl: '2JO', osis: '2John', slug: '2-john', testament: 'nt' },
  { name: '3 John', aliases: ['3john', '3joh', '3jn', '3jo', 'iii john', '3rd john'], vpl: '3JO', osis: '3John', slug: '3-john', testament: 'nt' },
  { name: 'Jude', aliases: ['jud', 'jde'], vpl: 'JUD', osis: 'Jude', slug: 'jude', testament: 'nt' },
  { name: 'Revelation', aliases: ['rev', 're', 'apocalypse', 'revelations'], vpl: 'REV', osis: 'Rev', slug: 'revelation', testament: 'nt' },
]

const BOOK_BY_KEY = new Map<string, BibleBook>()
for (const book of BIBLE_BOOKS) {
  BOOK_BY_KEY.set(normalizeBookKey(book.name), book)
  BOOK_BY_KEY.set(normalizeBookKey(book.vpl), book)
  BOOK_BY_KEY.set(normalizeBookKey(book.osis), book)
  BOOK_BY_KEY.set(normalizeBookKey(book.slug), book)
  for (const alias of book.aliases) BOOK_BY_KEY.set(normalizeBookKey(alias), book)
}

function normalizeBookKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export type ParsedReference = {
  book: BibleBook
  startChapter: number
  startVerse: number | null
  endChapter: number
  endVerse: number | null
  display: string
}

export function findBook(name: string): BibleBook | null {
  return BOOK_BY_KEY.get(normalizeBookKey(name)) ?? null
}

function stripReferenceNoise(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^(?:cf\.?|see|compare)\s+/i, '')
    .replace(/\s*\((?:kjv|king james(?: version)?)\)\s*$/i, '')
    .trim()
}

export function parseReference(input: string): ParsedReference | null {
  const raw = stripReferenceNoise(input)
  if (!raw || raw.length > 80) return null

  const match = raw.match(
    /^((?:[1-3]\s*)?[A-Za-z][A-Za-z.\s]*?)\s+(\d+)(?::(\d+)(?:\s*[-–—]\s*(?:(\d+):)?(\d+))?)?$/,
  )
  if (!match) return null

  const book = findBook(match[1])
  if (!book) return null

  const startChapter = Number(match[2])
  const startVerse = match[3] ? Number(match[3]) : null
  const endChapter = match[4] ? Number(match[4]) : startChapter
  const endVerse = match[5] ? Number(match[5]) : startVerse
  if (!Number.isInteger(startChapter) || startChapter < 1) return null
  if (startVerse != null && (!Number.isInteger(startVerse) || startVerse < 1)) return null
  if (!Number.isInteger(endChapter) || endChapter < startChapter) return null
  if (endVerse != null && (!Number.isInteger(endVerse) || endVerse < 1)) return null
  if (endChapter === startChapter && startVerse != null && endVerse != null && endVerse < startVerse) return null

  return {
    book,
    startChapter,
    startVerse,
    endChapter,
    endVerse,
    display: formatReference({ book, startChapter, startVerse, endChapter, endVerse }),
  }
}

/** Pull the first usable Bible reference out of messy AI wording. */
export function extractReference(input: string): ParsedReference | null {
  const cleaned = stripReferenceNoise(input)
  const direct = parseReference(cleaned)
  if (direct) return direct
  if (!cleaned) return null

  const lower = cleaned.toLowerCase()
  let best: { index: number; length: number; parsed: ParsedReference } | null = null

  for (const book of BIBLE_BOOKS) {
    const names = [book.name, book.osis, book.slug.replace(/-/g, ' '), ...book.aliases]
    for (const name of names) {
      const needle = name.toLowerCase()
      if (needle.length < 2) continue
      let from = 0
      while (from < lower.length) {
        const idx = lower.indexOf(needle, from)
        if (idx < 0) break
        const before = idx === 0 ? '' : lower[idx - 1] ?? ''
        const after = lower[idx + needle.length] ?? ''
        const boundaryBefore = !before || /[^a-z0-9]/.test(before)
        const boundaryAfter = !after || /[^a-z0-9]/.test(after)
        if (boundaryBefore && boundaryAfter) {
          const slice = cleaned.slice(idx)
          const piece = (slice.split(/[;,]/)[0] ?? '').trim()
          const parsed = parseReference(piece)
          if (parsed && (!best || idx < best.index || (idx === best.index && needle.length > best.length))) {
            best = { index: idx, length: needle.length, parsed }
          }
        }
        from = idx + needle.length
      }
    }
  }

  return best?.parsed ?? null
}

export function verseReferenceForLookup(input: string): string | null {
  const parsed = extractReference(input)
  if (!parsed) return null
  if (parsed.startVerse == null) {
    return formatReference({
      book: parsed.book,
      startChapter: parsed.startChapter,
      startVerse: 1,
      endChapter: parsed.startChapter,
      endVerse: 1,
    })
  }
  return parsed.display
}

export function formatReference(ref: {
  book: BibleBook
  startChapter: number
  startVerse: number | null
  endChapter: number
  endVerse: number | null
}): string {
  if (ref.startVerse == null) {
    if (ref.endChapter !== ref.startChapter) return `${ref.book.name} ${ref.startChapter}–${ref.endChapter}`
    return `${ref.book.name} ${ref.startChapter}`
  }
  if (ref.endChapter !== ref.startChapter && ref.endVerse != null) {
    return `${ref.book.name} ${ref.startChapter}:${ref.startVerse}–${ref.endChapter}:${ref.endVerse}`
  }
  if (ref.endVerse != null && ref.endVerse !== ref.startVerse) {
    return `${ref.book.name} ${ref.startChapter}:${ref.startVerse}–${ref.endVerse}`
  }
  return `${ref.book.name} ${ref.startChapter}:${ref.startVerse}`
}

export function toOsisVerse(book: BibleBook, chapter: number, verse: number): string {
  return `${book.osis}.${chapter}.${verse}`
}

export function parseOsisRef(osis: string): { book: BibleBook; chapter: number; verse: number; endChapter?: number; endVerse?: number } | null {
  const range = osis.split('-')
  const start = parseSingleOsis(range[0] ?? '')
  if (!start) return null
  if (range.length === 1) return start
  const end = parseSingleOsis(range[1] ?? '')
  if (!end) return start
  return { ...start, endChapter: end.chapter, endVerse: end.verse }
}

function parseSingleOsis(value: string): { book: BibleBook; chapter: number; verse: number } | null {
  const match = value.trim().match(/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/)
  if (!match) return null
  const book = findBook(match[1])
  if (!book) return null
  return { book, chapter: Number(match[2]), verse: Number(match[3]) }
}

export function bibleGraphePassageUrl(reference: string): string {
  const parsed = parseReference(reference)
  if (!parsed) return 'https://www.biblegraphe.com'
  if (parsed.startVerse == null) {
    return `https://www.biblegraphe.com/${parsed.book.slug}/${parsed.startChapter}?t=kjv`
  }
  if (parsed.endVerse != null && (parsed.endVerse !== parsed.startVerse || parsed.endChapter !== parsed.startChapter)) {
    return `https://www.biblegraphe.com/${parsed.book.slug}/${parsed.startChapter}?t=kjv`
  }
  return `https://www.biblegraphe.com/${parsed.book.slug}/${parsed.startChapter}/${parsed.startVerse}?t=kjv`
}

export function bibleGrapheWordUrl(strongs: string): string {
  const normalized = normalizeStrongs(strongs)
  if (!normalized) return 'https://www.biblegraphe.com'
  return `https://www.biblegraphe.com/word/${normalized}`
}

export function normalizeStrongs(value: string): string | null {
  const match = value.trim().toUpperCase().match(/^([HG])\s*0*(\d{1,5})[A-Z]?$/)
  if (!match) return null
  return `${match[1]}${Number(match[2])}`
}

export function languageFromStrongs(strongs: string): 'Hebrew' | 'Greek' | null {
  const normalized = normalizeStrongs(strongs)
  if (!normalized) return null
  return normalized.startsWith('H') ? 'Hebrew' : 'Greek'
}

export function langCodeFromLanguage(language: 'Hebrew' | 'Greek'): 'he' | 'gr' {
  return language === 'Hebrew' ? 'he' : 'gr'
}

export function firstHeading(text: string): string {
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    return trimmed.replace(/^#+\s*/, '')
  }
  return ''
}

export function isKjvHeading(text: string): boolean {
  return /\(KJV\)\s*$/.test(firstHeading(text))
}

export function extractLink(text: string): string | null {
  const match = text.match(/^Link:\s*(https:\/\/www\.biblegraphe\.com\S*)/m)
  return match?.[1] ?? null
}

export function extractPassageQuote(text: string): string {
  const lines = text.split('\n')
  const verses: string[] = []
  for (const line of lines) {
    const match = line.match(/^\*\*(\d+)\*\*\s+(.*)$/)
    if (match) verses.push(match[2].trim())
  }
  if (verses.length) return verses.join(' ')
  return lines
    .filter((line) => {
      const trimmed = line.trim()
      return trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('Link:') && !trimmed.startsWith('##')
    })
    .join(' ')
    .trim()
}

export function cleanVerseText(text: string): string {
  return text.replace(/^¶\s*/, '').replace(/\s+/g, ' ').trim()
}

export function stripMarkup(text: string): string {
  return text
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
