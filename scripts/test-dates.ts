import { asDay, localToday, parseStoredDay } from '../lib/dates.ts'
import { formatDay } from '../lib/format.ts'

const stored = '2026-12-29'
if (formatDay(stored) !== 'December 29, 2026') {
  throw new Error(`Date-only display shifted: ${formatDay(stored)}`)
}

const utcMidnight = new Date('2026-12-29T00:00:00.000Z')
if (asDay(utcMidnight) !== '2026-12-29') {
  throw new Error(`UTC midnight DATE shifted: ${asDay(utcMidnight)}`)
}

if (asDay('2026-12-29') !== '2026-12-29') {
  throw new Error('Plain date string was rewritten')
}

const missing = parseStoredDay('', { label: 'dream date' })
if (missing.ok) {
  throw new Error('A missing date must not fall back to the server UTC day')
}

const picked = parseStoredDay('2026-12-20', { label: 'dream date' })
if (!picked.ok || picked.date !== '2026-12-20') {
  throw new Error('A back-dated value must be stored exactly as picked')
}

// 8:37 PM Central on December 29 is already December 30 in UTC.
const centralEvening = new Date('2026-12-30T02:37:00.000Z')
const local = localToday(centralEvening, 'America/Chicago')
if (local !== '2026-12-29') {
  throw new Error(`Central evening date was ${local}`)
}
if (centralEvening.toISOString().slice(0, 10) !== '2026-12-30') {
  throw new Error('The UTC fixture no longer represents the reported bug')
}

console.log('date-only values stay on the chosen calendar day')
