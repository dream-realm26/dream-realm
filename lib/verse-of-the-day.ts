import { isValidDay } from './dates'

export type DailyVerse = {
  text: string
  ref: string
  date: string
  source: 'bible-gateway' | 'local'
}

const LOCAL_VERSES = [
  { text: '“Your word is a lamp unto my feet, and a light unto my path.”', ref: 'Psalm 119:105' },
  { text: '“For God speaketh once, yea twice, yet man perceiveth it not.”', ref: 'Job 33:14' },
  { text: '“Do not interpretations belong to God?”', ref: 'Genesis 40:8' },
  { text: '“If any of you lack wisdom, let him ask of God.”', ref: 'James 1:5' },
  { text: '“Trust in the LORD with all thine heart.”', ref: 'Proverbs 3:5' },
  { text: '“The LORD is my shepherd; I shall not want.”', ref: 'Psalm 23:1' },
  { text: '“Come unto me, all ye that labour and are heavy laden, and I will give you rest.”', ref: 'Matthew 11:28' },
]

const cache = new Map<string, DailyVerse>()

function dayNumber(day: string): number {
  const [year, month, date] = day.split('-').map(Number)
  return Math.floor(Date.UTC(year, month - 1, date) / 86400000)
}

export function localVerseForDay(day: string): DailyVerse {
  const verse = LOCAL_VERSES[Math.abs(dayNumber(day)) % LOCAL_VERSES.length]
  return { text: verse.text, ref: verse.ref, date: day, source: 'local' }
}

function decodeEntities(text: string): string {
  return text
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim()
}

function asQuoted(text: string): string {
  const trimmed = decodeEntities(text).replace(/^["“]|["”]$/g, '')
  return `“${trimmed}”`
}

type BibleGatewayVotd = {
  votd?: {
    text?: string
    rawtext?: string
    display_ref?: string
    reference?: string
    version_id?: string
    version?: string
    day?: string
    month?: string
    year?: string
  }
}

export async function fetchBibleGatewayVerse(day: string): Promise<DailyVerse | null> {
  if (!isValidDay(day)) return null
  const [year, month, date] = day.split('-')
  const url = `https://www.biblegateway.com/votd/get/?format=json&version=KJV&year=${year}&month=${Number(month)}&day=${Number(date)}`
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })
  if (!response.ok) return null
  const raw = await response.text()
  if (!raw.trim().startsWith('{')) return null
  const data = JSON.parse(raw) as BibleGatewayVotd
  const votd = data.votd
  if (!votd) return null
  const version = `${votd.version_id ?? ''} ${votd.version ?? ''}`.toUpperCase()
  if (!version.includes('KJV') && !version.includes('KING JAMES')) return null
  const text = votd.rawtext || votd.text
  const ref = votd.display_ref || votd.reference
  if (!text?.trim() || !ref?.trim()) return null
  return { text: asQuoted(text), ref: ref.trim(), date: day, source: 'bible-gateway' }
}

export async function verseOfTheDayForDate(
  day: string,
  fetcher: (day: string) => Promise<DailyVerse | null> = fetchBibleGatewayVerse,
): Promise<DailyVerse> {
  const cached = cache.get(day)
  if (cached) return cached
  try {
    const remote = await fetcher(day)
    if (remote) {
      cache.set(day, remote)
      return remote
    }
  } catch {
    // Fall through to the local KJV list.
  }
  const fallback = localVerseForDay(day)
  cache.set(day, fallback)
  return fallback
}

export function clearVerseCache() {
  cache.clear()
}
