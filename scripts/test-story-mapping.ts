import { readFileSync } from 'node:fs'
import {
  alignStoryHighlights,
  clipStoryParagraphs,
  findReferencesInText,
  hasStoryFormat,
  highlightStory,
  joinStoryParagraphs,
  replaceNearestQuote,
  sanitizeMappingOutput,
  storyPlainText,
  stripStoryClutter,
} from '../lib/story-mapping.ts'
import {
  LEGACY_POSSIBLE_MEANINGS_TITLE,
  STORY_CLOSING,
  STORY_SECTION_TITLE,
} from '../lib/interpretation-style.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const silkStory = [
  'Your dream opens with silk in many colors, and something seems to be imparted within it. In Scripture, fine linen may possibly point to beauty, worth and careful preparation, as in Proverbs 31:22: "her clothing is silk and purple."',
  'The word that came to you was wisdom, which in Scripture often means skill in living. Proverbs 4:7 says, "Wisdom is the principal thing; therefore get wisdom."',
  'Then the scene changes. You\'re wearing a royal blue suit, and blue in Scripture is tied to holy and priestly garments.',
  `Finally, you're in the driver's seat of a fine car. A chariot in Scripture is often linked with direction and authority, so sitting in the driver's seat may possibly suggest being trusted with direction. ${STORY_CLOSING}`,
]

assert(!hasStoryFormat({ overview: 'Old analytical paragraph.' } as { storyParagraphs?: string[] }), 'Old mappings must not look like the story format')
assert(hasStoryFormat({ storyParagraphs: silkStory }), 'New mappings with story paragraphs must use the story format')
assert(storyPlainText({ overview: 'Old analytical paragraph.' }) === 'Old analytical paragraph.', 'Old overview text must still render')
assert(joinStoryParagraphs(silkStory).includes('Your dream opens with silk'), 'Joined story text must keep the opening scene')

const clipped = clipStoryParagraphs([
  ...silkStory,
  'An extra paragraph that should be clipped.',
  'Another extra paragraph.',
])
assert(clipped.length <= 5, 'Story paragraphs must clip to 5')
assert(clipped[clipped.length - 1]?.includes('prayerful reflection'), 'Clipped stories must keep the closing line')

const sanitized = sanitizeMappingOutput(
  'This dream is open to multiple interpretations. Genesis 40:8 says, "Do not interpretations belong to God?"',
)
assert(!/\binterpretation/i.test(sanitized.split('"')[0] ?? ''), 'Mapper output must not call the dream an interpretation')
assert(sanitized.includes('Do not interpretations belong to God?'), 'KJV quotations must keep the Bible wording')

const stripped = stripStoryClutter('silk (שֵׁשׁ) H8336 and wisdom (חָכְמָה)')
assert(!stripped.includes('שֵׁשׁ') && !stripped.includes('H8336'), 'Story paragraphs must not keep original-script clutter or Strong\'s numbers')

const aligned = alignStoryHighlights(
  [
    { word: 'silk', originalWord: 'wrong' },
    { word: 'wisdom', originalWord: 'sophia' },
    { word: 'blue', originalWord: '' },
  ],
  [
    { name: 'Silk', language: 'Hebrew', originalWord: 'שֵׁשׁ', strongs: 'H8336' },
    { name: 'Wisdom', language: 'Greek', originalWord: 'σοφία', strongs: 'G4678' },
    { name: 'Wisdom', language: 'Hebrew', originalWord: 'חָכְמָה', strongs: 'H2451' },
    { name: 'Royal blue suit', language: 'Hebrew', originalWord: 'תְּכֵלֶת', strongs: 'H8504' },
    { name: 'Car', language: 'Hebrew', originalWord: '', strongs: '' },
  ],
  silkStory.join(' '),
)
assert(aligned.find((item) => item.word.toLowerCase() === 'silk')?.originalWord === 'שֵׁשׁ', 'Story highlights must use the verified card lemma')
assert(aligned.find((item) => item.word.toLowerCase() === 'wisdom')?.originalWord === 'חָכְמָה', 'Hebrew must be preferred over Greek when both cards exist')
assert(aligned.find((item) => item.word.toLowerCase() === 'blue')?.originalWord === 'תְּכֵלֶת', 'A short story word must match a longer verified card name')
assert(!aligned.some((item) => item.word.toLowerCase() === 'car' && item.originalWord), 'Unverified cards must not add an original-language word')

const parts = highlightStory('Your dream opens with silk and wisdom. Proverbs 31:22: "her clothing is silk and purple."', aligned)
assert(parts.some((part) => part.highlight && part.text.toLowerCase() === 'silk' && part.originalWord === 'שֵׁשׁ'), 'Silk must be highlighted with the Hebrew word beside it')
assert(parts.some((part) => part.highlight && part.text.toLowerCase() === 'wisdom' && part.originalWord === 'חָכְמָה'), 'Wisdom must be highlighted with the Hebrew word beside it')
assert(!parts.some((part) => part.originalWord && /H\d+|G\d+|shesh|chokmah/i.test(part.originalWord)), 'Story highlights must show only original script')
assert(
  parts.some((part) => !part.highlight && part.text.includes('her clothing is silk and purple.')),
  'KJV quotations must stay intact without Hebrew inserted into the verse',
)

const refs = findReferencesInText('Proverbs 31:22: "She maketh herself coverings of tapestry."')
assert(refs[0]?.reference === 'Proverbs 31:22', 'Story Scripture references must be found for KJV lookup')
const replaced = replaceNearestQuote(
  'Proverbs 31:22: "AI quote that should be replaced because it is long enough."',
  refs[0]?.index ?? 0,
  'She maketh herself coverings of tapestry; her clothing is silk and purple.',
)
assert(replaced.includes('her clothing is silk and purple'), 'Story quotes must be replaceable with verified KJV text')
assert(!replaced.includes('AI quote that should be replaced'), 'Unverified story quotes must not remain after KJV replacement')

const viewSource = readFileSync(new URL('../components/owner/ResultViews.tsx', import.meta.url), 'utf8')
const seekerView = viewSource.slice(viewSource.indexOf('export function SeekerResultView'), viewSource.indexOf('export function DiscipleResultView'))
const discipleView = viewSource.slice(viewSource.indexOf('export function DiscipleResultView'), viewSource.indexOf('export function StoredResultLoader'))
assert(seekerView.lastIndexOf('<PossibleMeaningsBox') > seekerView.lastIndexOf('footer-note'), 'Seeker story section must stay below the footer note')
assert(discipleView.lastIndexOf('<PossibleMeaningsBox') > discipleView.lastIndexOf('footer-note'), 'Disciple story section must stay below the footer note')
assert(seekerView.lastIndexOf('<UnfoldNote') > seekerView.lastIndexOf('<PossibleMeaningsBox'), 'Seeker follow-up note must sit below the story section')
assert(discipleView.lastIndexOf('<UnfoldNote') > discipleView.lastIndexOf('<PossibleMeaningsBox'), 'Disciple follow-up note must sit below the story section')
assert(viewSource.includes(STORY_SECTION_TITLE) || viewSource.includes('STORY_SECTION_TITLE'), 'New story results must use the approved story title')
assert(viewSource.includes('LEGACY_POSSIBLE_MEANINGS_TITLE'), 'Older saved mappings must keep the previous Possible Meanings heading')
assert(LEGACY_POSSIBLE_MEANINGS_TITLE === 'Possible Meanings: Suggestions Only', 'Legacy heading wording must stay unchanged')

const freeView = viewSource.slice(viewSource.indexOf('export function FreeResultView'), viewSource.indexOf('function SourceLink'))
assert(!freeView.includes('PossibleMeaningsBox') && !freeView.includes('story-paragraph'), 'Free mappings must keep the existing gated result layout')

console.log('Story mapping format, highlights, KJV quote replacement, and bottom placement passed')
