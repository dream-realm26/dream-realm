import { readFileSync } from 'node:fs'
import {
  SCRIPTURE_LOOKUP_UNAVAILABLE,
  ScriptureLookupUnavailableError,
  ScriptureNotFoundError,
  getCrossReferences,
  lookupPassage,
  lookupWord,
  searchScripture,
  setBibleLookupFnsForTests,
  verifyDiscipleMapping,
  verifySeekerMapping,
} from '../lib/bible-lookup.ts'
import { meaningRelatesToSymbol, wordMatchesSymbol } from '../lib/bible-word-match.ts'
import { resetRecordedBibleGrapheCalls, setBibleGrapheTransportForTests } from '../lib/bible-graphe.ts'
import { bibleLookupPayloadContainsDream, sanitizeBibleGrapheArgs } from '../lib/bible-privacy.ts'
import { extractReference, isKjvHeading, parseReference } from '../lib/bible-refs.ts'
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
assert(parseReference('Genesis 41:1-7 (KJV)')?.display === 'Genesis 41:1–7', 'KJV suffixes should still parse')
assert(extractReference('Genesis 41:1-7, 15-16')?.display === 'Genesis 41:1–7', 'Comma verse lists should keep the first range')
assert(extractReference('cf. Daniel 2:1, 19')?.display === 'Daniel 2:1', 'cf. prefixes and extra verses should still yield a reference')
assert(extractReference('Pharaoh dreamed in Genesis 41')?.display === 'Genesis 41', 'A chapter-only citation inside a sentence should parse')

setBibleLookupFnsForTests({
  graphePassage: async () => {
    throw new Error('Bible Graphe is down')
  },
  localPassage: async () => {
    throw new Error('local bible query failed')
  },
  localReady: async () => true,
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
assert(unavailable, 'Both sources erroring should throw ScriptureLookupUnavailableError')

setBibleLookupFnsForTests({
  graphePassage: async () => {
    throw new Error('Could not parse reference "Not a verse".')
  },
  localPassage: async () => null,
  localReady: async () => true,
})
let missing = false
try {
  await lookupPassage('Not a verse')
} catch (error) {
  missing = error instanceof ScriptureNotFoundError
}
assert(missing, 'A missing or unparseable reference must not be treated as a lookup outage')

setBibleLookupFnsForTests({
  grapheXrefs: async () => {
    throw new Error('Could not parse verse reference "Genesis 41". Try a single verse like "John 3:16".')
  },
  localXrefs: async () => [],
  localReady: async () => true,
})
const skipped = await getCrossReferences('Genesis 41', 'all', 5)
assert(Array.isArray(skipped), 'Chapter-only cross-references should return a list instead of failing the mapping')

setBibleLookupFnsForTests({
  grapheWord: async (query) => {
    if (query === 'H4325' || query === 'mayim' || query === 'מַי') {
      return '# מַי (ma.yim) — H4325\nLink: https://www.biblegraphe.com/word/H4325\n**Language:** Hebrew / Aramaic\n**Meaning:** water\n\n## Definition (STEPBible)\nwater, waters'
    }
    if (query === 'G5457' || query === 'phos' || query === 'φῶς') {
      return '# φῶς (phōs) — G5457\nLink: https://www.biblegraphe.com/word/G5457\n**Language:** Greek\n**Meaning:** light\n\n## Definition (STEPBible)\nlight'
    }
    throw new Error(`No lexicon mock for ${query}`)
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
  storyParagraphs: [
    'Your dream opens with water. This may suggest cleansing. Psalm 23:2 says, "AI quote that should be replaced because it is long enough."',
    'Then the scene changes, and light appears. This could suggest possible guidance.',
    'These are only possibilities for prayerful reflection. Please bring them to the Lord and to trusted biblical counsel.',
  ],
  storyHighlights: [
    { word: 'water', originalWord: 'mayim' },
    { word: 'light', originalWord: 'phos' },
  ],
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
assert(
  verifiedSeeker.storyHighlights?.find((item) => item.word === 'water')?.originalWord === 'מַי',
  'Story highlights must use the verified Hebrew lemma from the symbol card',
)
assert(
  verifiedSeeker.storyParagraphs?.[0]?.includes('still waters'),
  'Story Scripture quotes must be replaced with verified KJV text',
)
assert(
  !verifiedSeeker.storyParagraphs?.[0]?.includes('AI quote that should be replaced'),
  'Unverified story quotes must not remain after KJV lookup',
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

assert(
  meaningRelatesToSymbol('Wheat', 'wheat', 'wheat, grain'),
  'Wheat should match a wheat gloss',
)
assert(
  !meaningRelatesToSymbol('Wheat', 'dew', 'dew'),
  'Wheat must not match a dew gloss',
)
assert(
  wordMatchesSymbol(
    { lemma: 'מַי', transliteration: 'ma.yim', gloss: 'water', definition: 'water, waters' },
    { name: 'Water', originalWord: 'mayim', transliteration: 'mayim' },
  ),
  'A water card should match the verified water entry',
)

const dewEntry =
  '# טַל (ṭal) — H2919\nLink: https://www.biblegraphe.com/word/H2919\n**Language:** Hebrew / Aramaic\n**Meaning:** dew\n\n## Definition (STEPBible)\ndew'
const wheatEntry =
  '# חִטָּה (ḥiṭṭāh) — H2406\nLink: https://www.biblegraphe.com/word/H2406\n**Language:** Hebrew / Aramaic\n**Meaning:** wheat\n\n## Definition (STEPBible)\nwheat, grain'

setBibleLookupFnsForTests({
  grapheWord: async (query) => {
    if (query === 'H2919' || query === 'tal' || query === 'ṭal') return dewEntry
    if (query === 'H2406' || query === 'chittah' || query === 'ḥiṭṭāh' || query === 'wheat') {
      if (query === 'wheat') return 'No Hebrew or Greek lexicon entry found'
      return wheatEntry
    }
    return 'No Hebrew or Greek lexicon entry found'
  },
  localWord: async (query) => {
    if (query === 'H2919' || query === 'tal') {
      return {
        strongs: 'H2919',
        lemma: 'טַל',
        transliteration: 'ṭal',
        gloss: 'dew',
        definition: 'dew',
        language: 'Hebrew',
        sourceUrl: 'https://www.biblegraphe.com/word/H2919',
        text: dewEntry,
      }
    }
    if (query === 'H2406' || query === 'chittah') {
      return {
        strongs: 'H2406',
        lemma: 'חִטָּה',
        transliteration: 'ḥiṭṭāh',
        gloss: 'wheat',
        definition: 'wheat, grain',
        language: 'Hebrew',
        sourceUrl: 'https://www.biblegraphe.com/word/H2406',
        text: wheatEntry,
      }
    }
    return null
  },
  localEnglishLexicon: async (query) => {
    if (query.toLowerCase().includes('wheat')) {
      return [
        {
          strongs: 'H2406',
          lemma: 'חִטָּה',
          transliteration: 'ḥiṭṭāh',
          gloss: 'wheat',
          definition: 'wheat, grain',
          language: 'Hebrew',
          sourceUrl: 'https://www.biblegraphe.com/word/H2406',
          text: wheatEntry,
        },
      ]
    }
    return []
  },
  grapheSearch: async (query) =>
    `# Scripture Search for "${query}" (KJV)\nLink: https://www.biblegraphe.com/search?lang=en&q=${encodeURIComponent(query)}&t=kjv\n\n- **Genesis 41:49** [Exact] — "And Joseph gathered corn as the sand of the sea." (https://www.biblegraphe.com/genesis/41/49)`,
  graphePassage: async (reference) => {
    if (reference.startsWith('Psalm') || reference.startsWith('Psalms')) {
      return '# Psalms 23:2 (KJV)\nLink: https://www.biblegraphe.com/psalms/23/2?t=kjv\n\n**2** He maketh me to lie down in green pastures: he leadeth me beside the still waters.'
    }
    return kjvPassage.text
  },
  grapheXrefs: async () =>
    '# Cross-References for Psalm 23:2 (KJV)\nLink: https://www.biblegraphe.com/psalms/23/2\nVerse: "still waters"\n\n- **John 4:14** [Related] — "The water that I shall give him shall be in him a well of water." (https://www.biblegraphe.com/john/4/14)',
})
resetBibleMemoryForTests()
await clearLookupCacheForTests()
seedBibleMemoryForTests({
  verses: [
    { bookCode: 'GEN', chapter: 41, verse: 49, text: 'And Joseph gathered corn as the sand of the sea.' },
    { bookCode: 'PSA', chapter: 23, verse: 2, text: 'He leadeth me beside the still waters.' },
  ],
  lexicon: [
    {
      id: 'he:H2919',
      strongs: 'H2919',
      lang: 'he',
      lemma: 'טַל',
      transliteration: 'ṭal',
      gloss: 'dew',
      definition: 'dew',
    },
    {
      id: 'he:H2406',
      strongs: 'H2406',
      lang: 'he',
      lemma: 'חִטָּה',
      transliteration: 'ḥiṭṭāh',
      gloss: 'wheat',
      definition: 'wheat, grain',
    },
  ],
})

const wheatSeeker: SeekerResult = {
  tier: 'seeker',
  title: 'Wheat field',
  overview: 'The wheat may suggest provision.',
  highlightWords: ['wheat'],
  symbols: [
    {
      name: 'Wheat',
      language: 'Hebrew',
      originalWord: '',
      transliteration: '',
      strongs: 'H2919',
      meaning: 'Wheat',
      possibilities: 'Possible provision.',
    },
  ],
  similarDreams: [],
  prayer: null,
}

const verifiedWheat = await verifySeekerMapping(wheatSeeker)
assert(verifiedWheat.symbols[0]?.strongs === 'H2406', 'A Wheat card with H2919 should be corrected to H2406')
assert(verifiedWheat.symbols[0]?.originalWord === 'חִטָּה', 'The corrected Wheat card should use the verified wheat lemma')
assert(verifiedWheat.symbols[0]?.strongs !== 'H2919', 'The dew Strong’s number must not remain on a Wheat card')

const unmatchedSeeker: SeekerResult = {
  ...wheatSeeker,
  symbols: [
    {
      name: 'Xyzzy',
      language: 'Hebrew',
      originalWord: 'xyzzy',
      transliteration: 'xyzzy',
      strongs: 'H9999',
      meaning: 'Unknown',
      possibilities: 'Possible unknown image.',
    },
  ],
}
const verifiedUnmatched = await verifySeekerMapping(unmatchedSeeker)
assert(!verifiedUnmatched.symbols[0]?.strongs, 'A no-match symbol must not keep an unverified Strong’s number')
assert(!verifiedUnmatched.symbols[0]?.originalWord, 'A no-match symbol must not keep an unverified Hebrew or Greek word')

const wheatDisciple: DiscipleResult = {
  tier: 'one-time',
  title: 'Wheat field',
  scriptureAnchor: 'Psalm 23:2',
  interpretation: 'The wheat may suggest provision.',
  highlightWords: ['wheat'],
  symbols: [
    {
      name: 'Wheat',
      language: 'Hebrew',
      originalWord: '',
      transliteration: '',
      strongs: 'H2919',
      meaning: 'Wheat',
      scriptures: [{ reference: 'Psalm 23:2', quote: 'AI wheat quote' }],
    },
  ],
  similarDreams: [],
  prayer: null,
}
const verifiedOneTime = await verifyDiscipleMapping(wheatDisciple)
assert(verifiedOneTime.tier === 'one-time', 'One-time mappings should keep the one-time tier')
assert(verifiedOneTime.symbols[0]?.strongs === 'H2406', 'One-time Wheat cards should use the same verified Strong’s correction')
assert(
  verifiedOneTime.symbols[0]?.scriptures[0]?.quote.includes('still waters'),
  'One-time scripture quotes should be verified KJV text',
)

setBibleLookupFnsForTests({
  grapheWord: async (query) => {
    if (query === 'H2406' || query === 'chittah') return wheatEntry
    return 'No Hebrew or Greek lexicon entry found'
  },
  localWord: async (query) => {
    if (query === 'H2406' || query === 'chittah') {
      return {
        strongs: 'H2406',
        lemma: 'חִטָּה',
        transliteration: 'ḥiṭṭāh',
        gloss: 'wheat',
        definition: 'wheat, grain',
        language: 'Hebrew',
        sourceUrl: 'https://www.biblegraphe.com/word/H2406',
        text: wheatEntry,
      }
    }
    return null
  },
  localEnglishLexicon: async () => [],
  grapheSearch: async () => {
    throw new Error('Could not parse reference "search"')
  },
  localSearch: async () => [],
  graphePassage: async (reference) => {
    if (reference.startsWith('Psalm') || reference.startsWith('Psalms')) {
      return '# Psalms 23:2 (KJV)\nLink: https://www.biblegraphe.com/psalms/23/2?t=kjv\n\n**2** He maketh me to lie down in green pastures: he leadeth me beside the still waters.'
    }
    if (reference.startsWith('Genesis 41')) {
      return '# Genesis 41:1–7 (KJV)\nLink: https://www.biblegraphe.com/genesis/41?t=kjv\n\n**1** And it came to pass at the end of two full years, that Pharaoh dreamed: and, behold, he stood by the river.'
    }
    if (reference.startsWith('Daniel 2')) {
      return '# Daniel 2:1 (KJV)\nLink: https://www.biblegraphe.com/daniel/2/1?t=kjv\n\n**1** And in the second year of the reign of Nebuchadnezzar, Nebuchadnezzar dreamed dreams.'
    }
    throw new Error('Could not parse reference')
  },
  localPassage: async (reference) => {
    if (reference.includes('Psalm') || reference.includes('Psalms 23:2')) {
      return {
        reference: 'Psalms 23:2',
        quote: 'He leadeth me beside the still waters.',
        sourceUrl: 'https://www.biblegraphe.com/psalms/23/2?t=kjv',
        heading: 'Psalms 23:2 (KJV)',
        text: '# Psalms 23:2 (KJV)',
      }
    }
    return null
  },
  grapheXrefs: async (reference) => {
    if (reference.startsWith('Genesis 41') && !reference.includes(':')) {
      throw new Error('Could not parse verse reference "Genesis 41".')
    }
    return '# Cross-References for Psalms 23:2 (KJV)\nLink: https://www.biblegraphe.com/psalms/23/2\nVerse: "still waters"\n\n- **John 4:14** [Related] — "The water that I shall give him shall be in him a well of water." (https://www.biblegraphe.com/john/4/14)'
  },
  localXrefs: async () => [],
  localReady: async () => true,
})
resetBibleMemoryForTests()
await clearLookupCacheForTests()

const resilientSeeker: SeekerResult = {
  ...wheatSeeker,
  similarDreams: [
    {
      reference: 'Genesis 41',
      quote: 'Pharaoh dreamed',
      connection: 'Some may see this as possibly connected with a night dream.',
    },
    {
      reference: 'Not a real citation',
      quote: 'AI quote',
      connection: 'Some may see this as possibly connected with the dream.',
    },
    {
      reference: 'Psalm 23:2',
      quote: 'AI quote that should be replaced',
      connection: 'Some may see this as possibly connected with water imagery.',
    },
  ],
}
const verifiedResilientSeeker = await verifySeekerMapping(resilientSeeker)
assert(
  verifiedResilientSeeker.similarDreams?.some((item) => item.reference.includes('Psalms 23:2') || item.quote.includes('still waters')),
  'A valid similar-dream reference should still be verified',
)
assert(
  !verifiedResilientSeeker.similarDreams?.some((item) => item.reference === 'Not a real citation'),
  'An unparseable similar-dream reference should be dropped',
)

const resilientDisciple: DiscipleResult = {
  ...wheatDisciple,
  scriptureAnchor: 'Daniel 2',
  symbols: [
    {
      ...wheatDisciple.symbols[0]!,
      scriptures: [
        { reference: 'Genesis 41:1-7, 15', quote: 'AI odd quote' },
        { reference: 'Psalm 23:2', quote: 'AI wheat quote' },
      ],
    },
  ],
}
const verifiedResilientDisciple = await verifyDiscipleMapping(resilientDisciple)
assert(verifiedResilientDisciple.scriptureAnchor.length > 0, 'A chapter-only anchor should not fail the mapping')
assert(
  verifiedResilientDisciple.symbols[0]?.scriptures.some((item) => item.quote.includes('still waters')),
  'A valid disciple scripture should still be verified',
)

const aiSource = readFileSync(new URL('../lib/ai.ts', import.meta.url), 'utf8')
const interpretRoute = readFileSync(new URL('../app/api/interpret/route.ts', import.meta.url), 'utf8')
const dreamForm = readFileSync(new URL('../components/owner/DreamForm.tsx', import.meta.url), 'utf8')
assert(aiSource.includes('verifySeekerMapping('), 'Seeker mappings must go through Bible Graphe verification')
assert(aiSource.includes('verifyDiscipleMapping('), 'Disciple and one-time mappings must go through Bible Graphe verification')
assert(aiSource.includes('canonicalizeDreamResult'), 'Verified mappings must store one canonical name for each symbol meaning')
assert(interpretRoute.includes("interpretDisciple(dream, 'one-time')"), 'One-time results must use the verified Disciple mapping path')
assert(!aiSource.includes('verifyFreeMapping'), 'Free mappings stay on the short unverified symbol view')
assert(dreamForm.includes("Mapping..."), 'The dream form must show a loading state while mapping')
assert(dreamForm.includes('role="alert"'), 'The dream form must announce mapping errors')
assert(dreamForm.includes('data.error'), 'The dream form must show the server error message')
assert(dreamForm.includes('MappingProgress'), 'The dream form must keep a visible mapping status')
assert(dreamForm.includes('if (loading) return'), 'The dream form must block a second submit while mapping')

setBibleLookupFnsForTests(null)
console.log('Bible lookup fallback order, KJV checks, cache, and mapping verification passed')
process.exit(0)
