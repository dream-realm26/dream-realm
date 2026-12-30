const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
const MIN_DAY = '1900-01-01'

export function utcToday(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
}

/** Calendar day in the visitor's device time zone. Call this in the browser. */
export function localToday(now = new Date(), timeZone = deviceTimeZone()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  if (!year || !month || !day) {
    const fallbackYear = now.getFullYear()
    const fallbackMonth = String(now.getMonth() + 1).padStart(2, '0')
    const fallbackDay = String(now.getDate()).padStart(2, '0')
    return `${fallbackYear}-${fallbackMonth}-${fallbackDay}`
  }
  return `${year}-${month}-${day}`
}

export function addUtcDays(day: string, amount: number): string {
  const [year, month, date] = day.split('-').map(Number)
  const next = new Date(Date.UTC(year, month - 1, date + amount))
  return next.toISOString().slice(0, 10)
}

export function isValidDay(value: string): boolean {
  if (!DAY_RE.test(value)) return false
  const [year, month, date] = value.split('-').map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, date))
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === date
  )
}

export function dayFromTimestamp(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return utcToday()
  return parsed.toISOString().slice(0, 10)
}

function utcDayFromDate(value: Date): string {
  const year = value.getUTCFullYear()
  const month = String(value.getUTCMonth() + 1).padStart(2, '0')
  const day = String(value.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function asDay(value: unknown, fallbackIso?: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    // DATE columns arrive as UTC midnight. Read the UTC calendar day so a
    // server or browser west of UTC does not roll the stored date backward.
    return utcDayFromDate(value)
  }
  if (typeof value === 'string' && value.trim()) {
    const trimmed = value.trim()
    if (DAY_RE.test(trimmed.slice(0, 10)) && isValidDay(trimmed.slice(0, 10))) {
      return trimmed.slice(0, 10)
    }
    const parsed = new Date(trimmed)
    if (!Number.isNaN(parsed.getTime())) return utcDayFromDate(parsed)
  }
  if (fallbackIso) return dayFromTimestamp(fallbackIso)
  return utcToday()
}

export type DateParseResult = { ok: true; date: string } | { ok: false; error: string }

export function parseStoredDay(
  value: unknown,
  options?: { fallback?: string; label?: string },
): DateParseResult {
  const label = options?.label ?? 'date'
  if (value == null || value === '') {
    if (options?.fallback) return { ok: true, date: options.fallback }
    return { ok: false, error: `Please choose a ${label}.` }
  }
  if (typeof value !== 'string') {
    return { ok: false, error: `Please choose a valid ${label}.` }
  }
  const date = value.trim()
  if (!isValidDay(date)) {
    return { ok: false, error: `Please choose a valid ${label}.` }
  }
  if (date < MIN_DAY) {
    return { ok: false, error: `Please choose a ${label} on or after January 1, 1900.` }
  }
  // Allow one day of timezone slack so a local "today" is never rejected as future.
  const latest = addUtcDays(utcToday(), 1)
  if (date > latest) {
    return { ok: false, error: `The ${label} cannot be in the future.` }
  }
  return { ok: true, date }
}
