import { getSql, hasDatabase } from './store'

export type CachedLookup = {
  cacheKey: string
  tool: string
  translation: string
  payload: unknown
}

export type KjvVerseRow = {
  bookCode: string
  chapter: number
  verse: number
  text: string
}

export type LexiconRow = {
  id: string
  strongs: string
  lang: 'he' | 'gr'
  lemma: string
  transliteration: string
  gloss: string
  definition: string
}

export type CrossRefRow = {
  fromOsis: string
  toOsis: string
  votes: number
}

type MemoryBible = {
  cache: Map<string, CachedLookup>
  verses: KjvVerseRow[]
  lexicon: LexiconRow[]
  xrefs: CrossRefRow[]
}

const globalBible = globalThis as typeof globalThis & { __dreamRealmBible?: MemoryBible }

function memory(): MemoryBible {
  if (!globalBible.__dreamRealmBible) {
    globalBible.__dreamRealmBible = {
      cache: new Map(),
      verses: [],
      lexicon: [],
      xrefs: [],
    }
  }
  return globalBible.__dreamRealmBible
}

let bibleSchemaReady: Promise<void> | null = null

export async function ensureBibleSchema(): Promise<void> {
  if (!hasDatabase()) return
  if (!bibleSchemaReady) {
    bibleSchemaReady = (async () => {
      const db = await getSql()
      if (!db) return
      await db`
        CREATE TABLE IF NOT EXISTS bible_lookup_cache (
          cache_key TEXT PRIMARY KEY,
          tool TEXT NOT NULL,
          translation TEXT NOT NULL DEFAULT 'kjv',
          payload JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS bible_kjv_verses (
          book_code TEXT NOT NULL,
          chapter INTEGER NOT NULL,
          verse INTEGER NOT NULL,
          text TEXT NOT NULL,
          PRIMARY KEY (book_code, chapter, verse)
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS bible_lexicon (
          id TEXT PRIMARY KEY,
          strongs TEXT NOT NULL,
          lang TEXT NOT NULL,
          lemma TEXT NOT NULL,
          transliteration TEXT NOT NULL,
          gloss TEXT NOT NULL,
          definition TEXT NOT NULL
        )
      `
      await db`CREATE INDEX IF NOT EXISTS bible_lexicon_strongs_idx ON bible_lexicon (strongs)`
      await db`CREATE INDEX IF NOT EXISTS bible_lexicon_translit_idx ON bible_lexicon (lower(transliteration))`
      await db`
        CREATE TABLE IF NOT EXISTS bible_cross_references (
          from_osis TEXT NOT NULL,
          to_osis TEXT NOT NULL,
          votes INTEGER NOT NULL,
          PRIMARY KEY (from_osis, to_osis)
        )
      `
      await db`
        CREATE INDEX IF NOT EXISTS bible_cross_references_from_idx
        ON bible_cross_references (from_osis, votes DESC)
      `
      await db`
        CREATE TABLE IF NOT EXISTS bible_import_meta (
          source TEXT PRIMARY KEY,
          imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          row_count INTEGER NOT NULL DEFAULT 0
        )
      `
    })()
  }
  await bibleSchemaReady
}

export function resetBibleMemoryForTests(): void {
  globalBible.__dreamRealmBible = {
    cache: new Map(),
    verses: [],
    lexicon: [],
    xrefs: [],
  }
}

export async function clearLookupCacheForTests(): Promise<void> {
  memory().cache.clear()
  if (!hasDatabase()) return
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) return
  await db`DELETE FROM bible_lookup_cache`
}

export function seedBibleMemoryForTests(input: {
  verses?: KjvVerseRow[]
  lexicon?: LexiconRow[]
  xrefs?: CrossRefRow[]
}): void {
  const db = memory()
  if (input.verses) db.verses = input.verses
  if (input.lexicon) db.lexicon = input.lexicon
  if (input.xrefs) db.xrefs = input.xrefs
}

export async function readLookupCache(cacheKey: string): Promise<unknown | null> {
  if (!hasDatabase()) {
    return memory().cache.get(cacheKey)?.payload ?? null
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) return memory().cache.get(cacheKey)?.payload ?? null
  const rows = await db`SELECT payload FROM bible_lookup_cache WHERE cache_key = ${cacheKey} LIMIT 1`
  return rows[0] ? rows[0].payload : null
}

export async function writeLookupCache(entry: CachedLookup): Promise<void> {
  if (!hasDatabase()) {
    memory().cache.set(entry.cacheKey, entry)
    return
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) {
    memory().cache.set(entry.cacheKey, entry)
    return
  }
  await db`
    INSERT INTO bible_lookup_cache (cache_key, tool, translation, payload, created_at)
    VALUES (${entry.cacheKey}, ${entry.tool}, ${entry.translation}, ${db.json(entry.payload as never)}, NOW())
    ON CONFLICT (cache_key) DO UPDATE SET
      payload = EXCLUDED.payload,
      created_at = NOW()
  `
}

export async function localKjvVerses(
  bookCode: string,
  startChapter: number,
  startVerse: number | null,
  endChapter: number,
  endVerse: number | null,
): Promise<KjvVerseRow[]> {
  if (!hasDatabase()) {
    return memory().verses.filter((row) => verseInRange(row, bookCode, startChapter, startVerse, endChapter, endVerse))
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) {
    return memory().verses.filter((row) => verseInRange(row, bookCode, startChapter, startVerse, endChapter, endVerse))
  }
  const rows =
    startVerse == null
      ? await db`
          SELECT book_code, chapter, verse, text
          FROM bible_kjv_verses
          WHERE book_code = ${bookCode}
            AND chapter >= ${startChapter}
            AND chapter <= ${endChapter}
          ORDER BY chapter, verse
        `
      : await db`
          SELECT book_code, chapter, verse, text
          FROM bible_kjv_verses
          WHERE book_code = ${bookCode}
            AND (
              (chapter > ${startChapter} OR (chapter = ${startChapter} AND verse >= ${startVerse}))
              AND (chapter < ${endChapter} OR (chapter = ${endChapter} AND verse <= ${endVerse ?? startVerse}))
            )
          ORDER BY chapter, verse
        `
  return rows.map((row) => ({
    bookCode: String(row.book_code),
    chapter: Number(row.chapter),
    verse: Number(row.verse),
    text: String(row.text),
  }))
}

function verseInRange(
  row: KjvVerseRow,
  bookCode: string,
  startChapter: number,
  startVerse: number | null,
  endChapter: number,
  endVerse: number | null,
): boolean {
  if (row.bookCode !== bookCode) return false
  if (row.chapter < startChapter || row.chapter > endChapter) return false
  if (startVerse == null) return true
  if (row.chapter === startChapter && row.verse < startVerse) return false
  if (row.chapter === endChapter && endVerse != null && row.verse > endVerse) return false
  return true
}

function mapLexiconRow(row: Record<string, unknown>): LexiconRow {
  return {
    id: String(row.id),
    strongs: String(row.strongs),
    lang: row.lang === 'gr' ? 'gr' : 'he',
    lemma: String(row.lemma),
    transliteration: String(row.transliteration),
    gloss: String(row.gloss),
    definition: String(row.definition),
  }
}

export async function localLexiconByStrongs(strongs: string, lang?: 'he' | 'gr'): Promise<LexiconRow | null> {
  if (!hasDatabase()) {
    return pickPrimaryLexicon(memory().lexicon.filter((row) => row.strongs === strongs && (!lang || row.lang === lang)))
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) {
    return pickPrimaryLexicon(memory().lexicon.filter((row) => row.strongs === strongs && (!lang || row.lang === lang)))
  }
  const rows = lang
    ? await db`
        SELECT id, strongs, lang, lemma, transliteration, gloss, definition
        FROM bible_lexicon
        WHERE strongs = ${strongs} AND lang = ${lang}
        ORDER BY id
        LIMIT 1
      `
    : await db`
        SELECT id, strongs, lang, lemma, transliteration, gloss, definition
        FROM bible_lexicon
        WHERE strongs = ${strongs}
        ORDER BY id
        LIMIT 1
      `
  return rows[0] ? mapLexiconRow(rows[0] as Record<string, unknown>) : null
}

export async function localLexiconByQuery(query: string, lang?: 'he' | 'gr'): Promise<LexiconRow | null> {
  const needle = query.trim()
  if (!needle) return null
  if (!hasDatabase()) {
    return pickPrimaryLexicon(
      memory().lexicon.filter((row) => {
        if (lang && row.lang !== lang) return false
        return (
          row.transliteration.toLowerCase() === needle.toLowerCase() ||
          row.lemma === needle ||
          row.gloss.toLowerCase() === needle.toLowerCase()
        )
      }),
    )
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) return localLexiconByQueryMemory(needle, lang)
  const rows = lang
    ? await db`
        SELECT id, strongs, lang, lemma, transliteration, gloss, definition
        FROM bible_lexicon
        WHERE lang = ${lang}
          AND (lower(transliteration) = ${needle.toLowerCase()} OR lemma = ${needle} OR lower(gloss) = ${needle.toLowerCase()})
        ORDER BY id
        LIMIT 1
      `
    : await db`
        SELECT id, strongs, lang, lemma, transliteration, gloss, definition
        FROM bible_lexicon
        WHERE lower(transliteration) = ${needle.toLowerCase()} OR lemma = ${needle} OR lower(gloss) = ${needle.toLowerCase()}
        ORDER BY id
        LIMIT 1
      `
  return rows[0] ? mapLexiconRow(rows[0] as Record<string, unknown>) : null
}

function localLexiconByQueryMemory(needle: string, lang?: 'he' | 'gr'): LexiconRow | null {
  return pickPrimaryLexicon(
    memory().lexicon.filter((row) => {
      if (lang && row.lang !== lang) return false
      return (
        row.transliteration.toLowerCase() === needle.toLowerCase() ||
        row.lemma === needle ||
        row.gloss.toLowerCase() === needle.toLowerCase()
      )
    }),
  )
}

function pickPrimaryLexicon(rows: LexiconRow[]): LexiconRow | null {
  if (!rows.length) return null
  return [...rows].sort((a, b) => a.id.localeCompare(b.id))[0] ?? null
}

function lexiconEnglishHaystack(row: LexiconRow): string {
  return `${row.gloss} ${row.definition}`.toLowerCase()
}

function rankEnglishLexiconMatch(row: LexiconRow, needle: string): number {
  const gloss = row.gloss.toLowerCase()
  if (gloss === needle) return 0
  if (gloss.split(/[,;/]/).map((part) => part.trim()).includes(needle)) return 1
  if (gloss.includes(needle)) return 2
  if (row.definition.toLowerCase().includes(needle)) return 3
  return 4
}

export async function localLexiconSearchByEnglish(
  query: string,
  lang?: 'he' | 'gr',
  limit = 8,
): Promise<LexiconRow[]> {
  const needle = query.trim().toLowerCase()
  if (!needle) return []

  const rankAndSlice = (rows: LexiconRow[]) =>
    rows
      .filter((row) => (!lang || row.lang === lang) && lexiconEnglishHaystack(row).includes(needle))
      .sort((a, b) => {
        const rank = rankEnglishLexiconMatch(a, needle) - rankEnglishLexiconMatch(b, needle)
        return rank !== 0 ? rank : a.id.localeCompare(b.id)
      })
      .slice(0, limit)

  if (!hasDatabase()) return rankAndSlice(memory().lexicon)
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) return rankAndSlice(memory().lexicon)

  const like = `%${needle}%`
  const rows = lang
    ? await db`
        SELECT id, strongs, lang, lemma, transliteration, gloss, definition
        FROM bible_lexicon
        WHERE lang = ${lang}
          AND (lower(gloss) LIKE ${like} OR lower(definition) LIKE ${like})
        LIMIT 24
      `
    : await db`
        SELECT id, strongs, lang, lemma, transliteration, gloss, definition
        FROM bible_lexicon
        WHERE lower(gloss) LIKE ${like} OR lower(definition) LIKE ${like}
        LIMIT 24
      `
  return rankAndSlice(rows.map((row) => mapLexiconRow(row as Record<string, unknown>)))
}

export async function localCrossReferences(fromOsis: string, limit: number): Promise<CrossRefRow[]> {
  if (!hasDatabase()) {
    return memory()
      .xrefs.filter((row) => row.fromOsis === fromOsis && row.votes > 0)
      .sort((a, b) => b.votes - a.votes)
      .slice(0, limit)
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) {
    return memory()
      .xrefs.filter((row) => row.fromOsis === fromOsis && row.votes > 0)
      .sort((a, b) => b.votes - a.votes)
      .slice(0, limit)
  }
  const rows = await db`
    SELECT from_osis, to_osis, votes
    FROM bible_cross_references
    WHERE from_osis = ${fromOsis} AND votes > 0
    ORDER BY votes DESC
    LIMIT ${limit}
  `
  return rows.map((row) => ({
    fromOsis: String(row.from_osis),
    toOsis: String(row.to_osis),
    votes: Number(row.votes),
  }))
}

export async function localSearchKjv(query: string, limit: number): Promise<KjvVerseRow[]> {
  const needle = query.trim().replace(/^"|"$/g, '')
  if (!needle) return []
  if (!hasDatabase()) {
    return memory()
      .verses.filter((row) => row.text.toLowerCase().includes(needle.toLowerCase()))
      .slice(0, limit)
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) {
    return memory()
      .verses.filter((row) => row.text.toLowerCase().includes(needle.toLowerCase()))
      .slice(0, limit)
  }
  const rows = await db`
    SELECT book_code, chapter, verse, text
    FROM bible_kjv_verses
    WHERE text ILIKE ${'%' + needle + '%'}
    ORDER BY book_code, chapter, verse
    LIMIT ${limit}
  `
  return rows.map((row) => ({
    bookCode: String(row.book_code),
    chapter: Number(row.chapter),
    verse: Number(row.verse),
    text: String(row.text),
  }))
}

export async function replaceKjvVerses(rows: KjvVerseRow[]): Promise<void> {
  if (!hasDatabase()) {
    memory().verses = rows
    return
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) throw new Error('DATABASE_URL is required to import Bible data')
  await db`TRUNCATE bible_kjv_verses`
  await insertBatches(rows, 400, async (batch) => {
    await db`
      INSERT INTO bible_kjv_verses (book_code, chapter, verse, text)
      SELECT * FROM UNNEST(
        ${batch.map((row) => row.bookCode)}::text[],
        ${batch.map((row) => row.chapter)}::int[],
        ${batch.map((row) => row.verse)}::int[],
        ${batch.map((row) => row.text)}::text[]
      )
    `
  })
  await writeImportMeta('kjv', rows.length)
}

export async function replaceLexicon(rows: LexiconRow[]): Promise<void> {
  if (!hasDatabase()) {
    memory().lexicon = rows
    return
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) throw new Error('DATABASE_URL is required to import Bible data')
  await db`TRUNCATE bible_lexicon`
  await insertBatches(rows, 300, async (batch) => {
    await db`
      INSERT INTO bible_lexicon (id, strongs, lang, lemma, transliteration, gloss, definition)
      SELECT * FROM UNNEST(
        ${batch.map((row) => row.id)}::text[],
        ${batch.map((row) => row.strongs)}::text[],
        ${batch.map((row) => row.lang)}::text[],
        ${batch.map((row) => row.lemma)}::text[],
        ${batch.map((row) => row.transliteration)}::text[],
        ${batch.map((row) => row.gloss)}::text[],
        ${batch.map((row) => row.definition)}::text[]
      )
    `
  })
  await writeImportMeta('lexicon', rows.length)
}

export async function replaceCrossReferences(rows: CrossRefRow[]): Promise<void> {
  if (!hasDatabase()) {
    memory().xrefs = rows
    return
  }
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) throw new Error('DATABASE_URL is required to import Bible data')
  await db`TRUNCATE bible_cross_references`
  await insertBatches(rows, 500, async (batch) => {
    await db`
      INSERT INTO bible_cross_references (from_osis, to_osis, votes)
      SELECT * FROM UNNEST(
        ${batch.map((row) => row.fromOsis)}::text[],
        ${batch.map((row) => row.toOsis)}::text[],
        ${batch.map((row) => row.votes)}::int[]
      )
    `
  })
  await writeImportMeta('cross-references', rows.length)
}

async function writeImportMeta(source: string, rowCount: number): Promise<void> {
  const db = await getSql()
  if (!db) return
  await db`
    INSERT INTO bible_import_meta (source, imported_at, row_count)
    VALUES (${source}, NOW(), ${rowCount})
    ON CONFLICT (source) DO UPDATE SET imported_at = NOW(), row_count = EXCLUDED.row_count
  `
}

async function insertBatches<T>(rows: T[], size: number, write: (batch: T[]) => Promise<void>): Promise<void> {
  for (let i = 0; i < rows.length; i += size) {
    await write(rows.slice(i, i + size))
  }
}

export async function localBibleReady(): Promise<boolean> {
  if (!hasDatabase()) return memory().verses.length > 0
  await ensureBibleSchema()
  const db = await getSql()
  if (!db) return memory().verses.length > 0
  const rows = await db`SELECT 1 FROM bible_kjv_verses LIMIT 1`
  return rows.length > 0
}
