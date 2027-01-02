import { canonicalSymbolKey, canonicalSymbolName, canonicalizeSymbols, buildSymbolPatterns } from '../lib/patterns.ts'
import { parseSearchDate, searchDreamMappings } from '../lib/mapping-search.ts'
import { buildScriptureIndex } from '../lib/scripture-history.ts'
import { localVerseForDay, verseOfTheDayForDate, clearVerseCache } from '../lib/verse-of-the-day.ts'
import { buildMemberDocx } from '../lib/export-docx.ts'
import type { DreamRecord, JournalRecord } from '../lib/types.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

assert(canonicalSymbolName('Car') === 'Cart/Wagon', 'Car must become Cart/Wagon')
assert(canonicalSymbolName('Chariot') === 'Chariot', 'Chariot must stay its own symbol')
assert(canonicalSymbolKey('Car') !== canonicalSymbolKey('Chariot'), 'Car and chariot labels must use separate keys')
assert(canonicalSymbolName('Answer / Silence') === 'Silence', 'Answer / Silence must become Silence')
assert(canonicalSymbolName('Answer / withheld reply') === 'Silence', 'Answer / withheld reply must become Silence')
assert(canonicalSymbolName('Silence / Not answering') === 'Answer', 'Not answering must become Answer')
assert(canonicalSymbolName('Garment / suit') === 'Garment', 'Garment / suit must become Garment')
assert(canonicalSymbolName('Business-like Garments') === 'Garment', 'Business-like Garments must become Garment')
assert(canonicalSymbolName('Robe') === 'Robe', 'Robe must stay its own symbol')
assert(
  canonicalSymbolName("Chariot (as the dream's car imagery)") === 'Chariot',
  'Parenthetical chariot labels must become Chariot',
)
assert(canonicalSymbolName('Royal Blue') === 'Royal Blue', 'Clean multi-word labels must stay short and intact')
assert(canonicalSymbolName('Doors') === 'Door', 'Plural labels must resolve to the canonical singular')
assert(canonicalSymbolName('Pulling Up') === 'Pull', 'Pulling Up must resolve to Pull')
assert(canonicalSymbolName('Walking') === 'Walk', 'Walking must resolve to Walk')

const merged = canonicalizeSymbols([
  { name: 'Car', meaning: 'A vehicle' },
  { name: 'Truck', meaning: 'A vehicle' },
])
assert(merged.length === 1 && merged[0]?.name === 'Cart/Wagon', 'Car and truck must collapse to Cart/Wagon')

function dream(partial: Partial<DreamRecord> & Pick<DreamRecord, 'id' | 'title' | 'dreamText' | 'dreamDate'>): DreamRecord {
  return {
    userId: 'usr_1',
    tier: 'disciple',
    unfoldNote: '',
    createdAt: `${partial.dreamDate}T12:00:00.000Z`,
    result: {
      tier: 'disciple',
      title: partial.title,
      scriptureAnchor: 'Psalm 23:2',
      interpretation: 'This may suggest still water.',
      highlightWords: ['water'],
      symbols: [
        {
          name: 'Car',
          language: 'Hebrew',
          originalWord: 'רֶכֶב',
          transliteration: 'rekeb',
          strongs: 'H7393',
          meaning: 'A vehicle',
          scriptures: [{ reference: 'Psalm 23:2', quote: 'He leadeth me beside the still waters.' }],
        },
      ],
    },
    ...partial,
  }
}

const dreams = [
  dream({ id: 'd1', title: 'Night ride', dreamText: 'I rode in a quiet car.', dreamDate: '2026-01-15' }),
  dream({
    id: 'd2',
    title: 'Open road',
    dreamText: 'A chariot waited by the gate.',
    dreamDate: '2026-03-02',
    result: {
      tier: 'disciple',
      title: 'Open road',
      scriptureAnchor: 'Psalm 23:2',
      interpretation: 'This may suggest a journey.',
      highlightWords: ['chariot'],
      symbols: [
        {
          name: 'Chariot',
          language: 'Hebrew',
          originalWord: 'רֶכֶב',
          transliteration: 'rekeb',
          strongs: 'H7393',
          meaning: 'A vehicle',
          scriptures: [{ reference: 'Genesis 41:43', quote: 'And he made him to ride in the second chariot.' }],
        },
      ],
    },
  }),
]

const patterns = buildSymbolPatterns(dreams)
assert(patterns.length === 2, 'Patterns must keep car and chariot as separate symbols')
assert(patterns.some((item) => item.name === 'Cart/Wagon'), 'The car pattern must use Cart/Wagon')
assert(patterns.some((item) => item.name === 'Chariot'), 'The chariot pattern must use Chariot')

assert(parseSearchDate('January 15, 2026')?.kind === 'day', 'Month-name dates must parse')
assert(parseSearchDate('1/15/2026')?.value === '2026-01-15', 'US dates must parse')
assert(searchDreamMappings(dreams, 'january 15').some((item) => item.dream.id === 'd1'), 'Displayed dates must match search')
assert(searchDreamMappings(dreams, 'CAR').some((item) => item.dream.id === 'd1'), 'Symbol search must be case-insensitive')
assert(searchDreamMappings(dreams, 'chariot').length === 1, 'Chariot search must find the chariot mapping only')
assert(searchDreamMappings(dreams, 'car').length === 1, 'Car search must find the cart mapping only')
assert(searchDreamMappings(dreams, 'quiet').some((item) => item.dream.id === 'd1'), 'Partial dream-text search must match')
assert(searchDreamMappings(dreams, 'zzzz').length === 0, 'Unknown queries must return no mappings')

const journal: JournalRecord[] = [
  {
    id: 'j1',
    userId: 'usr_1',
    title: 'Still waters',
    body: 'I kept thinking about Psalm 23:2 after the dream.',
    mood: '',
    entryDate: '2026-01-16',
    dreamId: 'd1',
    createdAt: '2026-01-16T12:00:00.000Z',
    updatedAt: '2026-01-16T12:00:00.000Z',
  },
]
const scripture = buildScriptureIndex(dreams, journal)
const psalm = scripture.find((item) => item.key.includes('23:2') && item.key.includes('psalm'))
assert(psalm && psalm.appearances.length >= 2, 'Scripture Index must count mapping and journal appearances')
assert(psalm?.appearances.some((item) => item.kind === 'journal' && item.href.includes('entry=j1')), 'Journal appearances must link to the entry')

assert(localVerseForDay('2026-12-31').ref !== localVerseForDay('2027-01-01').ref, 'Local fallback verses must change across a non-leap new year')

clearVerseCache()
const fallback = await verseOfTheDayForDate('2027-01-01', async () => null)
assert(fallback.source === 'local', 'A failed remote verse fetch must use the local KJV fallback')
const remote = await verseOfTheDayForDate('2027-01-02', async () => ({
  text: '“Test verse.”',
  ref: 'John 3:16',
  date: '2027-01-02',
  source: 'bible-gateway',
}))
assert(remote.source === 'bible-gateway' && remote.ref === 'John 3:16', 'A successful remote verse must be cached and returned')

const docx = buildMemberDocx({
  email: 'member@example.com',
  name: 'Member',
  dreams,
  journal,
})
assert(docx[0] === 0x50 && docx[1] === 0x4b, 'The Word export must be a docx zip file')
const docxText = new TextDecoder().decode(docx)
assert(docxText.includes('Dream Mapping'), 'The Word export must use Dream Mapping wording')
assert(!/\binterpretation/i.test(docxText), 'The Word export must not use interpretation wording')

console.log('Member feature grouping, search, scripture history, verse fallback, and Word export passed')
