import {
  SCRIPTURE_LOOKUP_UNAVAILABLE,
  ScriptureLookupUnavailableError,
  getCrossReferences,
  lookupPassage,
  lookupWord,
  searchScripture,
  setBibleLookupFnsForTests,
  verifyDiscipleMapping,
  verifySeekerMapping,
} from '../lib/bible-lookup.ts'
import { resetRecordedBibleGrapheCalls, setBibleGrapheTransportForTests } from '../lib/bible-graphe.ts'
import { bibleLookupPayloadContainsDream, sanitizeBibleGrapheArgs } from '../lib/bible-privacy.ts'
import { isKjvHeading } from '../lib/bible-refs.ts'
import { clearLookupCacheForTests, resetBibleMemoryForTests, seedBibleMemoryForTests } from '../lib/bible-store.ts'
import type { DiscipleResult, SeekerResult } from '../lib/types.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

resetBibleMemoryForTests()
await clearLookupCacheForTests()
resetRecordedBibleGrapheCalls()
setBibleGrapheTransportForTests(null)

const kjvPassage = {
  reference: 'John 3:16',
  quote: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
  sourceUrl: 'https://www.biblegraphe.com/john/3/16?t=kjv',
  heading: 'John 3:16 (KJV)',
  text: '# John 3:16 (KJV)\nLink: https://www.biblegraphe.com/john/3/16?t=kjv\n\n**16** For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
}

seedBibleMemoryForTests({
  verses: [
    {
      bookCode: 'JOH',
      chapter: 3,
      verse: 16,
      text: kjvPassage.quote,
    },
    {
      bookCode: 'PSA',
      chapter: 23,
      verse: 2,
      text: 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.',
    },
    {
      bookCode: 'PRO',
      chapter: 25,
      verse: 2,
      text: 'It is the glory of God to conceal a thing: but the honour of kings is to search out a matter.',
    },
  ],
  lexicon: [
    {
      id: 'he:H4325',
      strongs: 'H4325',
      lang: 'he',
      lemma: 'מַי',
      transliteration: 'ma.yim',
      gloss: 'water',
      definition: 'water, waters',
    },
    {
      id: 'gr:G5457',
      strongs: 'G5457',
      lang: 'gr',
      lemma: 'φῶς',
      transliteration: 'phōs',
      gloss: 'light',
      definition: 'light',
    },
  ],
  xrefs: [{ fromOsis: 'John.3.16', toOsis: 'John.3.15', votes: 12 }],
})

assert(isKjvHeading('# John 3:16 (KJV)\nLink: x'), 'KJV heading check should accept a KJV passage')
assert(!isKjvHeading('# John 3:16 (BSB)\nLink: x'), 'KJV heading check should reject BSB')

const safe = sanitizeBibleGrapheArgs('lookup_passage', {
  reference: 'John 3:16',
  translation: 'bsb',
})
assert(safe.translation === 'kjv', 'Lookups must force the KJV translation')
assert(!('include_interlinear' in safe), 'Lookups must not pass include_interlinear')

let blocked = false
try {
  sanitizeBibleGrapheArgs('lookup_passage', {
    reference: 'John 3:16',
    translation: 'kjv',
    include_interlinear: true,
  })
} catch {
  blocked = true
}
assert(blocked, 'include_interlinear must be rejected')

const dream = 'I dreamed of a river and a lamp beside my bed last night.'
assert(
  !bibleLookupPayloadContainsDream(
    { method: 'tools/call', params: { name: 'lookup_passage', arguments: { reference: 'John 3:16', translation: 'kjv' } } },
    dream,
  ),
  'A reference lookup must not contain the dream text',
)

let grapheCalls = 0
setBibleLookupFnsForTests({
  graphePassage: async () => {
    grapheCalls += 1
    return kjvPassage.text
  },
  localPassage: async () => {
    throw new Error('Local lookup should not run when Bible Graphe succeeds')
  },
})
const first = await lookupPassage('John 3:16')
assert(first.quote.includes('only begotten Son'), 'Bible Graphe success should return KJV text')
assert(first.source === 'bible-graphe', 'Successful Bible Graphe lookups should be marked as such')
const second = await lookupPassage('John 3:16')
assert(second.quote === first.quote, 'Cached lookups should return the same KJV text')
assert(grapheCalls === 1, 'A cached lookup should not call Bible Graphe again')

setBibleLookupFnsForTests({
  graphePassage: async () => {
    throw new Error('Bible Graphe is down')
  },
  localPassage: async (reference) => (reference.includes('John 3:16') ? kjvPassage : null),
})
resetBibleMemoryForTests()
await clearLookupCacheForTests()
seedBibleMemoryForTests({
  verses: [{ bookCode: 'JOH', chapter: 3, verse: 16, text: kjvPassage.quote }],
})
const fallback = await lookupPassage('John 3:16')
assert(fallback.source === 'local', 'A Bible Graphe failure should fall back to the local copy')
assert(fallback.quote.includes('everlasting life'), 'Local fallback should still return KJV text')

setBibleLookupFnsForTests({
  graphePassage: async () => '# John 3:16 (BSB)\n\n**16** For God so loved the world that He gave His one and only Son.',
  localPassage: async () => kjvPassage,
})
resetBibleMemoryForTests()
await clearLookupCacheForTests()
const rejected = await lookupPassage('John 3:16')
assert(rejected.source === 'local', 'A non-KJV Bible Graphe result should fall back to the local copy')
assert(!rejected.quote.includes('one and only Son'), 'Rejected BSB text must not be shown')

setBibleLookupFnsForTests({
  graphePassage: async () => {
    throw new Error('Bible Graphe is down')
  },
  localPassage: async () => null,
  grapheWord: async () => {
    throw new Error('Bible Graphe is down')
  },
  localWord: async () => null,
  grapheXrefs: async () => {
    throw new Error('Bible Graphe is down')
  },
  localXrefs: async () => null,
  grapheSearch: async () => {
    throw new Error('Bible Graphe is down')
  },
  localSearch: async () => [],
})
let unavailable = false
try {
  await lookupPassage('John 3:16')
} catch (error) {
  unavailable = error instanceof ScriptureLookupUnavailableError
  assert(
    error instanceof Error && error.message === SCRIPTURE_LOOKUP_UNAVAILABLE,
    'Both sources failing should use the kind unavailable message',
  )
}
assert(unavailable, 'Both sources failing should throw ScriptureLookupUnavailableError')

setBibleLookupFnsForTests({
  grapheWord: async (query) => {
    if (query === 'H4325') {
      return '# מַי (ma.yim) — H4325\nLink: https://www.biblegraphe.com/word/H4325\n**Language:** Hebrew / Aramaic\n**Meaning:** water\n\n## Definition (STEPBible)\nwater, waters'
    }
    return '# φῶς (phōs) — G5457\nLink: https://www.biblegraphe.com/word/G5457\n**Language:** Greek\n**Meaning:** light\n\n## Definition (STEPBible)\nlight'
  },
  graphePassage: async (reference) => {
    if (reference.startsWith('Psalm') || reference.startsWith('Psalms')) {
      return '# Psalms 23:2 (KJV)\nLink: https://www.biblegraphe.com/psalms/23/2?t=kjv\n\n**2** He maketh me to lie down in green pastures: he leadeth me beside the still waters.'
    }
    if (reference.startsWith('Proverbs')) {
      return '# Proverbs 25:2 (KJV)\nLink: https://www.biblegraphe.com/proverbs/25/2?t=kjv\n\n**2** It is the glory of God to conceal a thing: but the honour of kings is to search out a matter.'
    }
    return kjvPassage.text
  },
  grapheXrefs: async () =>
    '# Cross-References for John 3:16 (KJV)\nLink: https://www.biblegraphe.com/john/3/16\nVerse: "For God so loved the world"\n\n- **John 3:15** [Parallel] — "That whosoever believeth in him should not perish, but have eternal life." (https://www.biblegraphe.com/john/3/15)',
  grapheSearch: async () =>
    '# Scripture Search for "Proverbs 25:2" (KJV)\nLink: https://www.biblegraphe.com/search?lang=en&q=Proverbs%2025:2&t=kjv\n\n- **Proverbs 25:2** [Exact] — "It is the glory of God to conceal a thing: but the honour of kings is to search out a matter." (https://www.biblegraphe.com/proverbs/25/2)',
})
resetBibleMemoryForTests()
await clearLookupCacheForTests()

const seeker: SeekerResult = {
  tier: 'seeker',
  title: 'River and lamp',
  overview: 'The water may suggest cleansing.',
  highlightWords: ['river'],
  symbols: [
    {
      name: 'Light',
      language: 'Greek',
      originalWord: 'phos',
      transliteration: 'phos',
      strongs: 'G5457',
      meaning: 'Light',
      possibilities: 'Possible guidance.',
    },
    {
      name: 'Water',
      language: 'Hebrew',
      originalWord: 'mayim',
      transliteration: 'mayim',
      strongs: 'H4325',
      meaning: 'Water',
      possibilities: 'Cleansing or trial.',
    },
  ],
  similarDreams: [
    {
      reference: 'Psalm 23:2',
      quote: 'AI quote that should be replaced',
      connection: 'Some may see this as possibly connected with water imagery.',
    },
  ],
  prayer: null,
}

const verifiedSeeker = await verifySeekerMapping(seeker)
assert(verifiedSeeker.symbols[0]?.language === 'Hebrew', 'Hebrew symbols should appear above Greek symbols')
assert(verifiedSeeker.symbols[0]?.originalWord === 'מַי', 'Word studies should use the verified lemma')
assert(
  verifiedSeeker.similarDreams?.[0]?.quote.includes('still waters'),
  'Similar-dream quotes should be replaced with verified KJV text',
)
assert(
  verifiedSeeker.similarDreams?.[0]?.quote !== 'AI quote that should be replaced',
  'AI-generated quotes must not remain in the mapping',
)

const disciple: DiscipleResult = {
  tier: 'disciple',
  title: 'Hidden matter',
  scriptureAnchor: 'Proverbs 25:2',
  interpretation: 'This may suggest a hidden matter.',
  highlightWords: ['river'],
  symbols: [
    {
      name: 'Light',
      language: 'Greek',
      originalWord: 'phos',
      transliteration: 'phos',
      strongs: 'G5457',
      meaning: 'Light',
      scriptures: [{ reference: 'John 3:16', quote: 'AI disciple quote' }],
    },
    {
      name: 'Water',
      language: 'Hebrew',
      originalWord: 'mayim',
      transliteration: 'mayim',
      strongs: 'H4325',
      meaning: 'Water',
      scriptures: [{ reference: 'Psalm 23:2', quote: 'AI water quote' }],
    },
  ],
  similarDreams: [],
  prayer: null,
}

const verifiedDisciple = await verifyDiscipleMapping(disciple)
assert(verifiedDisciple.symbols[0]?.language === 'Hebrew', 'Disciple mappings should list Hebrew above Greek')
assert(
  verifiedDisciple.symbols[1]?.scriptures[0]?.quote.includes('only begotten Son'),
  'Disciple scripture quotes should be verified KJV text',
)
assert(verifiedDisciple.scriptureAnchorQuote?.includes('glory of God'), 'The scripture anchor should include verified KJV text')
assert((verifiedDisciple.relatedPassages?.length ?? 0) > 0, 'Disciple mappings should include verified cross-references')

const word = await lookupWord('H4325', 'he')
assert(word.strongs === 'H4325', 'Word lookup should keep the Strong’s number')
const xrefs = await getCrossReferences('John 3:16', 'all', 5)
assert(xrefs[0]?.quote.includes('eternal life'), 'Cross-references should keep KJV previews')
const search = await searchScripture('Proverbs 25:2', 'en', 'exact', 3)
assert(search[0]?.reference.includes('Proverbs'), 'KJV search should return verified references')

setBibleLookupFnsForTests(null)
console.log('Bible lookup fallback order, KJV checks, cache, and mapping verification passed')
process.exit(0)
