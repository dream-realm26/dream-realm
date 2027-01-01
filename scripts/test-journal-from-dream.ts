import { readFileSync } from 'node:fs'
import { journalTitleFromDream } from '../lib/journal.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const labeled = journalTitleFromDream('Silk and wisdom', '2026-12-31')
assert(labeled.includes('Silk and wisdom'), 'Journal title must keep the dream title')
assert(labeled.includes('December 31, 2026'), 'Journal title must keep the dream date')
assert(journalTitleFromDream('  ', '2026-01-02').startsWith('Dream mapping'), 'Untitled mappings still get a journal label')

const extras = readFileSync(new URL('../components/owner/ReadingExtras.tsx', import.meta.url), 'utf8')
assert(extras.includes('Save to my Journal'), 'The follow-up note must offer Save to my Journal')
assert(extras.includes('WHAT CAME OF THIS DREAM?'), 'The follow-up heading must stay unchanged')

const views = readFileSync(new URL('../components/owner/ResultViews.tsx', import.meta.url), 'utf8')
const seekerView = views.slice(views.indexOf('export function SeekerResultView'), views.indexOf('export function DiscipleResultView'))
const discipleView = views.slice(views.indexOf('export function DiscipleResultView'), views.indexOf('export function StoredResultLoader'))
assert(seekerView.lastIndexOf('<UnfoldNote') > seekerView.lastIndexOf('<PossibleMeaningsBox'), 'Seeker note must be last, below the story')
assert(discipleView.lastIndexOf('<UnfoldNote') > discipleView.lastIndexOf('<PossibleMeaningsBox'), 'Disciple note must be last, below the story')
assert(seekerView.includes('{shared ? <UnfoldedNoteView'), 'Shared seeker pages must keep the read-only note view')
assert(!seekerView.includes('{shared ? <UnfoldNote'), 'Shared pages must not show the owner note editor')

const journalUi = readFileSync(new URL('../components/owner/JournalClient.tsx', import.meta.url), 'utf8')
assert(journalUi.includes('Open this mapping'), 'Journal entries saved from a mapping must link back to that mapping')
assert(journalUi.includes('/interpretations/${entry.dreamId}'), 'The mapping link must use the saved dream id')
assert(journalUi.includes('className="outline-btn"'), 'The mapping link must use the same outline button style as Edit')
assert(
  journalUi.indexOf('Open this mapping') > journalUi.indexOf('View full entry'),
  'Open this mapping must sit in the action row after View full entry',
)
assert(
  journalUi.indexOf('Open this mapping') < journalUi.lastIndexOf('Edit'),
  'Open this mapping must sit before Edit in the action row',
)

const journalApi = readFileSync(new URL('../app/api/journal/route.ts', import.meta.url), 'utf8')
assert(journalApi.includes('getDream(userId, dreamId)'), 'Saving a note to the journal must load only the signed-in owner mapping')
assert(journalApi.includes('fromDreamId'), 'The journal API must accept a mapping id from the owner')

const sharePage = readFileSync(new URL('../app/share/[token]/page.tsx', import.meta.url), 'utf8')
assert(!sharePage.includes('UnfoldNote'), 'Shared mapping pages must not include the owner journal action')

console.log('Journal-from-dream labels, owner-only save, and note placement passed')
