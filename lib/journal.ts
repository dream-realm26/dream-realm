import { parseStoredDay } from './dates'
import { formatDay } from './format'

export const JOURNAL_TITLE_MAX = 120
export const JOURNAL_BODY_MAX = 10000
export const JOURNAL_MOOD_MAX = 40

export function journalTitleFromDream(title: string, dreamDate: string): string {
  const base = title.trim() || 'Dream mapping'
  const labeled = `${base} (${formatDay(dreamDate)})`
  if (labeled.length <= JOURNAL_TITLE_MAX) return labeled
  return base.slice(0, JOURNAL_TITLE_MAX)
}

export type JournalInput = {
  title: string
  body: string
  mood: string
  entryDate: string
}

export function parseJournalInput(
  raw: { title?: unknown; body?: unknown; mood?: unknown; entryDate?: unknown },
  options?: { partial?: boolean; current?: JournalInput },
): { ok: true; value: JournalInput } | { ok: false; error: string } {
  const partial = Boolean(options?.partial)
  const current = options?.current

  const bodySource = raw.body !== undefined ? raw.body : partial ? current?.body : ''
  const body = typeof bodySource === 'string' ? bodySource.trim() : ''
  if (!partial || raw.body !== undefined) {
    if (!body) return { ok: false, error: 'Please write a journal entry.' }
    if (body.length > JOURNAL_BODY_MAX) {
      return { ok: false, error: `Please keep journal entries under ${JOURNAL_BODY_MAX} characters.` }
    }
  }

  const titleSource = raw.title !== undefined ? raw.title : partial ? current?.title : ''
  let title = typeof titleSource === 'string' ? titleSource.trim() : ''
  if (title.length > JOURNAL_TITLE_MAX) {
    return { ok: false, error: `Please keep the title under ${JOURNAL_TITLE_MAX} characters.` }
  }
  if (!title) title = body.slice(0, 42) || current?.title || 'Journal entry'

  const moodSource = raw.mood !== undefined ? raw.mood : partial ? current?.mood : ''
  const mood = typeof moodSource === 'string' ? moodSource.trim() : ''
  if (mood.length > JOURNAL_MOOD_MAX) {
    return { ok: false, error: `Please keep the mood or tag under ${JOURNAL_MOOD_MAX} characters.` }
  }

  const dateSource = raw.entryDate !== undefined ? raw.entryDate : partial ? current?.entryDate : undefined
  const parsedDate = parseStoredDay(dateSource, { label: 'entry date' })
  if (!parsedDate.ok) return parsedDate

  return {
    ok: true,
    value: {
      title,
      body: body || current?.body || '',
      mood,
      entryDate: parsedDate.date,
    },
  }
}
