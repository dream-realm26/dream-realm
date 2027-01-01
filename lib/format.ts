import { canonicalSymbolKey, canonicalSymbolName, clusterSymbolNames } from './patterns'

export { localVerseForDay as verseOfTheDay } from './verse-of-the-day'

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

export function recurringPatterns(
  dreams: { createdAt: string; result: { symbols?: { name: string }[] } }[],
  journal: { body: string; createdAt: string }[],
) {
  const counts = new Map<string, { count: number; dates: string[]; name: string }>()
  const names = dreams.flatMap((dream) => (dream.result.symbols ?? []).map((symbol) => symbol.name))
  const clustered = clusterSymbolNames(names)
  for (const dream of dreams) {
    const seen = new Set<string>()
    for (const symbol of dream.result.symbols ?? []) {
      const raw = symbol.name.trim()
      if (!raw) continue
      const key = clustered.get(raw) || canonicalSymbolKey(raw)
      if (!key || seen.has(key)) continue
      seen.add(key)
      const current = counts.get(key) ?? { count: 0, dates: [], name: canonicalSymbolName(raw) }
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
    .map(([, value]) => ({
      name: value.name,
      detail: `appeared in ${value.count} saved notes (${Array.from(new Set(value.dates)).slice(0, 4).join(', ')})`,
    }))
}
