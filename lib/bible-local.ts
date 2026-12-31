import {
  bibleGraphePassageUrl,
  bibleGrapheWordUrl,
  cleanVerseText,
  findBook,
  formatReference,
  parseOsisRef,
  parseReference,
  extractReference,
  toOsisVerse,
} from './bible-refs'
import {
  localBibleReady,
  localCrossReferences,
  localKjvVerses,
  localLexiconByQuery,
  localLexiconByStrongs,
  localLexiconSearchByEnglish,
  localSearchKjv,
} from './bible-store'

export type LocalPassage = {
  reference: string
  quote: string
  sourceUrl: string
  heading: string
  text: string
}

export type LocalWord = {
  strongs: string
  lemma: string
  transliteration: string
  gloss: string
  definition: string
  language: 'Hebrew' | 'Greek'
  sourceUrl: string
  text: string
}

export type LocalCrossRef = {
  reference: string
  quote: string
  sourceUrl: string
}

function bookNameFromCode(code: string): string {
  return findBook(code)?.name ?? code
}

export async function localLookupPassage(reference: string): Promise<LocalPassage | null> {
  if (!(await localBibleReady())) return null
  const parsed = extractReference(reference) ?? parseReference(reference)
  if (!parsed) return null
  const rows = await localKjvVerses(
    parsed.book.vpl,
    parsed.startChapter,
    parsed.startVerse,
    parsed.endChapter,
    parsed.endVerse,
  )
  if (!rows.length) return null
  const quote = rows.map((row) => cleanVerseText(row.text)).join(' ')
  const display = parsed.display
  const heading = `${display} (KJV)`
  const sourceUrl = bibleGraphePassageUrl(display)
  const body = rows
    .map((row) => `**${row.verse}** ${cleanVerseText(row.text)}`)
    .join('\n')
  return {
    reference: display,
    quote,
    sourceUrl,
    heading,
    text: `# ${heading}\nLink: ${sourceUrl}\n\n${body}`,
  }
}

export async function localSearchLexiconByEnglish(
  query: string,
  lang?: 'he' | 'gr',
  limit = 8,
): Promise<LocalWord[]> {
  const rows = await localLexiconSearchByEnglish(query, lang, limit)
  return rows.map((row) => {
    const language = row.lang === 'he' ? 'Hebrew' : 'Greek'
    const sourceUrl = bibleGrapheWordUrl(row.strongs)
    return {
      strongs: row.strongs,
      lemma: row.lemma,
      transliteration: row.transliteration,
      gloss: row.gloss,
      definition: row.definition,
      language,
      sourceUrl,
      text: `# ${row.lemma} (${row.transliteration}) — ${row.strongs}\nLink: ${sourceUrl}\n**Language:** ${language}\n**Meaning:** ${row.gloss}\n\n## Definition (STEPBible)\n${row.definition}`,
    }
  })
}

export async function localLookupWord(query: string, lang?: 'he' | 'gr'): Promise<LocalWord | null> {
  const strongsMatch = query.trim().toUpperCase().match(/^([HG])\s*0*(\d{1,5})/)
  const row = strongsMatch
    ? await localLexiconByStrongs(`${strongsMatch[1]}${Number(strongsMatch[2])}`, lang)
    : await localLexiconByQuery(query, lang)
  if (!row) return null
  const language = row.lang === 'he' ? 'Hebrew' : 'Greek'
  const sourceUrl = bibleGrapheWordUrl(row.strongs)
  return {
    strongs: row.strongs,
    lemma: row.lemma,
    transliteration: row.transliteration,
    gloss: row.gloss,
    definition: row.definition,
    language,
    sourceUrl,
    text: `# ${row.lemma} (${row.transliteration}) — ${row.strongs}\nLink: ${sourceUrl}\n**Language:** ${language}\n**Meaning:** ${row.gloss}\n\n## Definition (STEPBible)\n${row.definition}`,
  }
}

export async function localGetCrossReferences(reference: string, limit = 8): Promise<LocalCrossRef[] | null> {
  if (!(await localBibleReady())) return null
  const parsed = extractReference(reference) ?? parseReference(reference)
  if (!parsed) return null
  const startVerse = parsed.startVerse ?? 1
  const fromOsis = toOsisVerse(parsed.book, parsed.startChapter, startVerse)
  const rows = await localCrossReferences(fromOsis, limit)
  if (!rows.length) return []
  const results: LocalCrossRef[] = []
  for (const row of rows) {
    const target = parseOsisRef(row.toOsis)
    if (!target) continue
    const display =
      target.endVerse && (target.endVerse !== target.verse || (target.endChapter && target.endChapter !== target.chapter))
        ? formatReference({
            book: target.book,
            startChapter: target.chapter,
            startVerse: target.verse,
            endChapter: target.endChapter ?? target.chapter,
            endVerse: target.endVerse,
          })
        : `${target.book.name} ${target.chapter}:${target.verse}`
    const passage = await localLookupPassage(display)
    if (!passage) continue
    results.push({
      reference: passage.reference,
      quote: passage.quote,
      sourceUrl: passage.sourceUrl,
    })
  }
  return results
}

export async function localSearchScripture(query: string, limit = 8): Promise<LocalPassage[]> {
  const rows = await localSearchKjv(query, limit)
  const results: LocalPassage[] = []
  for (const row of rows) {
    const reference = `${bookNameFromCode(row.bookCode)} ${row.chapter}:${row.verse}`
    const passage = await localLookupPassage(reference)
    if (passage) results.push(passage)
  }
  return results
}
