import { defaultSynonymMap } from '../lib/synonym-map.ts'
import {
  kjvHasWord,
  normalizeReviewWord,
  recordExtractedSymbolWords,
  safeSingular,
  suggestSymbolGroup,
  wordIsMapped,
  listOpenSymbolWordReviews,
  setSymbolWordReviewStatus,
} from '../lib/symbol-review.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

assert(normalizeReviewWord('Lanterns') === 'lantern', 'Plural words must be stored in a safe singular form')
assert(normalizeReviewWord('the') == null, 'Stop-words must be skipped')
assert(normalizeReviewWord('ox') == null, 'Very short words must be skipped')
assert(safeSingular('glass') === 'glass', 'Words ending in ss must stay intact')
assert(kjvHasWord('altar'), 'Altar must match a King James verse')
assert(!kjvHasWord('smartphone'), 'A modern word with no King James match must stay unmatched')

const groups = defaultSynonymMap().groups
assert(wordIsMapped('dove', groups), 'A mapped word must not be treated as new')
assert(!wordIsMapped('altar', groups), 'An unmapped word must be eligible for review')
assert(suggestSymbolGroup('chariots', groups) === 'Chariot', 'A close group word must be suggested')

const previous = process.env.DATABASE_URL
delete process.env.DATABASE_URL
await recordExtractedSymbolWords(['Altars', 'the', 'Dove'])
await recordExtractedSymbolWords(['altar'])
const open = await listOpenSymbolWordReviews()
const altar = open.find((item) => item.word === 'altar')
assert(altar?.count === 2, 'Repeated unmapped words must increase the count')
assert(altar?.kjvMatch === true, 'The review row must record whether the KJV has the word')
assert(!open.some((item) => item.word === 'dove'), 'Mapped words must not enter the review list')
await setSymbolWordReviewStatus('altar', 'rejected')
const afterReject = await listOpenSymbolWordReviews()
assert(!afterReject.some((item) => item.word === 'altar'), 'Rejected words must leave the review list')
if (previous) process.env.DATABASE_URL = previous

console.log('Symbol word review normalization, KJV match, and suggestions passed')
