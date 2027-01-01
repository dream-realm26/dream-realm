import { formatDay } from './format'
import { symbolKeyLookup, symbolMatchesQuery } from './patterns'
import type { DreamRecord } from './types'

const MONTHS: Record<string, number> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sep: 9,
  sept: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
}

export type MappingSearchMatch = {
  dream: DreamRecord
  reasons: string[]
}

type ParsedDate =
  | { kind: 'day'; value: string }
  | { kind: 'month'; value: string }
  | { kind: 'year'; value: string }
  | { kind: 'month-day'; value: string }
  | { kind: 'month-name'; value: string }

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function isoDay(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  const parsed = new Date(Date.UTC(year, month - 1, day))
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    return null
  }
  return `${year}-${pad(month)}-${pad(day)}`
}

/** Parse a date a member might type: ISO, US numeric, or a month name. */
export function parseSearchDate(query: string): ParsedDate | null {
  const raw = query.trim().toLowerCase().replace(/,/g, ' ').replace(/\s+/g, ' ')
  if (!raw) return null

  const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (iso) {
    const day = isoDay(Number(iso[1]), Number(iso[2]), Number(iso[3]))
    return day ? { kind: 'day', value: day } : null
  }

  const isoMonth = raw.match(/^(\d{4})-(\d{1,2})$/)
  if (isoMonth) {
    const month = Number(isoMonth[2])
    if (month >= 1 && month <= 12) return { kind: 'month', value: `${isoMonth[1]}-${pad(month)}` }
  }

  const us = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
  if (us) {
    const day = isoDay(Number(us[3]), Number(us[1]), Number(us[2]))
    return day ? { kind: 'day', value: day } : null
  }

  const usMonth = raw.match(/^(\d{1,2})[/-](\d{4})$/)
  if (usMonth) {
    const month = Number(usMonth[1])
    if (month >= 1 && month <= 12) return { kind: 'month', value: `${usMonth[2]}-${pad(month)}` }
  }

  if (/^\d{4}$/.test(raw)) return { kind: 'year', value: raw }

  const monthDayYear = raw.match(/^([a-z]+)\s+(\d{1,2})(?:\s+(\d{4}))?$/)
  if (monthDayYear && MONTHS[monthDayYear[1]]) {
    const month = MONTHS[monthDayYear[1]]
    const dayNum = Number(monthDayYear[2])
    if (monthDayYear[3]) {
      const day = isoDay(Number(monthDayYear[3]), month, dayNum)
      return day ? { kind: 'day', value: day } : null
    }
    if (dayNum >= 1 && dayNum <= 31) return { kind: 'month-day', value: `${pad(month)}-${pad(dayNum)}` }
  }

  const monthYear = raw.match(/^([a-z]+)\s+(\d{4})$/)
  if (monthYear && MONTHS[monthYear[1]]) {
    return { kind: 'month', value: `${monthYear[2]}-${pad(MONTHS[monthYear[1]])}` }
  }

  if (MONTHS[raw]) return { kind: 'month-name', value: pad(MONTHS[raw]) }

  return null
}

function dateMatches(dreamDate: string, parsed: ParsedDate): boolean {
  if (parsed.kind === 'day') return dreamDate === parsed.value
  if (parsed.kind === 'month') return dreamDate.startsWith(parsed.value)
  if (parsed.kind === 'year') return dreamDate.startsWith(parsed.value)
  if (parsed.kind === 'month-day') return dreamDate.slice(5) === parsed.value
  return dreamDate.slice(5, 7) === parsed.value
}

function symbolNames(dream: DreamRecord): string[] {
  return (dream.result.symbols ?? []).map((symbol) => symbol.name).filter(Boolean)
}

function textHas(haystack: string, needle: string): boolean {
  return haystack.toLowerCase().includes(needle)
}

export function searchDreamMappings(dreams: DreamRecord[], query: string): MappingSearchMatch[] {
  const q = query.trim().toLowerCase()
  if (!q) return dreams.map((dream) => ({ dream, reasons: [] }))

  const parsedDate = parseSearchDate(query)
  const keyFor = symbolKeyLookup(dreams)
  const queryKey = keyFor(query)

  return dreams.flatMap((dream) => {
    const reasons: string[] = []
    if (textHas(dream.title, q)) reasons.push('title')
    if (textHas(dream.dreamText, q)) reasons.push('dream text')

    const displayDate = formatDay(dream.dreamDate).toLowerCase()
    if (
      dream.dreamDate.includes(q) ||
      displayDate.includes(q) ||
      (parsedDate && dateMatches(dream.dreamDate, parsedDate))
    ) {
      reasons.push('date')
    }

    const matchedSymbols = symbolNames(dream).filter(
      (name) => symbolMatchesQuery(name, query) || (queryKey && keyFor(name) === queryKey),
    )
    if (matchedSymbols.length) reasons.push(`symbol: ${matchedSymbols.join(', ')}`)

    return reasons.length ? [{ dream, reasons }] : []
  })
}

export function mappingSearchEmptyMessage(query: string): string {
  const trimmed = query.trim()
  if (!trimmed) return 'No saved dream mappings yet.'
  return `No dream mappings match “${trimmed}”. Try a title, a word from the dream, a date such as January 15 or 2026-01-15, or a symbol.`
}
