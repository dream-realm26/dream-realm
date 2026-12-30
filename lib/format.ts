export function formatDate(iso: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return formatDay(iso)
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDay(day: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day)
  if (!match) return formatDate(day)
  const parsed = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function highlightDream(text: string, words: string[]): Array<{ text: string; highlight: boolean }> {
  const unique = Array.from(
    new Set(words.map((w) => w.trim()).filter((w) => w.length > 1)),
  ).sort((a, b) => b.length - a.length)
  if (unique.length === 0) return [{ text, highlight: false }]

  const escaped = unique.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi')
  const parts: Array<{ text: string; highlight: boolean }> = []
  let last = 0
  let match: RegExpExecArray | null
  while ((match = regex.exec(text))) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), highlight: false })
    parts.push({ text: match[0], highlight: true })
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), highlight: false })
  return parts
}

const VERSES = [
  { text: '“Your word is a lamp to my feet and a light to my path.”', ref: 'Psalm 119:105' },
  { text: '“For God speaks in one way, and in two, though man does not perceive it.”', ref: 'Job 33:14' },
  { text: '“Do not interpretations belong to God?”', ref: 'Genesis 40:8' },
  { text: '“If any of you lacks wisdom, let him ask God.”', ref: 'James 1:5' },
  { text: '“Trust in the Lord with all your heart.”', ref: 'Proverbs 3:5' },
  { text: '“The Lord is my shepherd; I shall not want.”', ref: 'Psalm 23:1' },
  { text: '“Come to me, all who labor and are heavy laden, and I will give you rest.”', ref: 'Matthew 11:28' },
]

export function verseOfTheDay() {
  const start = Date.UTC(new Date().getUTCFullYear(), 0, 0)
  const day = Math.floor((Date.now() - start) / 86400000)
  return VERSES[day % VERSES.length]
}

export function recurringPatterns(
  dreams: { createdAt: string; result: { symbols?: { name: string }[] } }[],
  journal: { body: string; createdAt: string }[],
) {
  const counts = new Map<string, { count: number; dates: string[] }>()
  for (const dream of dreams) {
    for (const symbol of dream.result.symbols ?? []) {
      const key = symbol.name.trim()
      if (!key) continue
      const current = counts.get(key) ?? { count: 0, dates: [] }
      current.count += 1
      current.dates.push(formatDate(dream.createdAt))
      counts.set(key, current)
    }
  }
  for (const entry of journal) {
    for (const [key, current] of Array.from(counts.entries())) {
      if (entry.body.toLowerCase().includes(key.toLowerCase())) {
        current.count += 1
        current.dates.push(formatDate(entry.createdAt))
      }
    }
  }
  return Array.from(counts.entries())
    .filter(([, value]) => value.count >= 2)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8)
    .map(([name, value]) => ({
      name,
      detail: `appeared in ${value.count} saved notes (${Array.from(new Set(value.dates)).slice(0, 4).join(', ')})`,
    }))
}
