import { clipDiscipleOutput, discipleSchema } from '../lib/ai.ts'
import {
  BANNED_CALLING_PHRASES,
  BANNED_CERTAINTY_PHRASES,
  BANNED_COMMAND_PHRASES,
  BANNED_COUNSELING_PHRASES,
  BANNED_DIRECTIVE_PHRASES,
  BANNED_PHRASE_VARIANTS,
  INTERPRETATION_FIELD_DESCRIPTIONS,
  OVERLY_CERTAIN_PHRASES,
  PRAYER_AND_COUNSEL_ENCOURAGEMENT,
  PREFERRED_TENTATIVE_PHRASES,
  interpretationStyleRules,
} from '../lib/interpretation-style.ts'

const sample = {
  title: 'Still Waters and a Lamp',
  scriptureAnchor: 'Proverbs 25:2',
  interpretation:
    'The water in this dream may suggest cleansing and rest. The lamp could point to possible guidance. Some may see both images as invitations to pray and seek biblical counsel.',
  highlightWords: ['water', 'lamp', 'path'],
  symbols: [
    {
      name: 'Water',
      language: 'Hebrew' as const,
      originalWord: 'מַיִם',
      transliteration: 'mayim',
      strongs: 'H4325',
      meaning: 'Water, often a picture of life, cleansing, or trial.',
      scriptures: [
        { reference: 'Psalm 23:2', quote: 'He leads me beside still waters.' },
        {
          reference: 'John 4:14',
          quote: 'The water that I will give him will become in him a spring of water.',
        },
      ],
    },
    {
      name: 'Lamp',
      language: 'Greek' as const,
      originalWord: 'λύχνος',
      transliteration: 'lychnos',
      strongs: 'G3088',
      meaning: 'A lamp that gives light for the path.',
      scriptures: [
        { reference: 'Psalm 119:105', quote: 'Your word is a lamp to my feet and a light to my path.' },
        { reference: 'Matthew 5:15', quote: 'Nor do people light a lamp and put it under a basket.' },
        { reference: 'John 8:12', quote: 'I am the light of the world.' },
      ],
    },
    {
      name: 'Path',
      language: 'Hebrew' as const,
      originalWord: 'אֹרַח',
      transliteration: 'orach',
      strongs: 'H734',
      meaning: 'A way or manner of life.',
      scriptures: [
        { reference: 'Proverbs 3:6', quote: 'In all your ways acknowledge him, and he will make straight your paths.' },
        { reference: 'Psalm 16:11', quote: 'You make known to me the path of life.' },
      ],
    },
  ],
}

const parsed = discipleSchema.parse(sample)
if (parsed.symbols.length !== 3) {
  throw new Error(`Expected 3 symbols, got ${parsed.symbols.length}`)
}

const clipped = clipDiscipleOutput({
  ...sample,
  highlightWords: Array.from({ length: 15 }, (_, i) => `word-${i}`),
  symbols: [
    ...sample.symbols,
    ...sample.symbols,
    ...sample.symbols,
  ].map((symbol, index) => ({
    ...symbol,
    name: `${symbol.name}-${index}`,
    scriptures: [
      ...symbol.scriptures,
      { reference: 'Psalm 1:1', quote: 'Blessed is the one.' },
      { reference: 'Psalm 1:2', quote: 'His delight is in the law of the Lord.' },
    ],
  })),
})

if (clipped.highlightWords.length !== 12) {
  throw new Error(`Expected highlightWords to clip to 12, got ${clipped.highlightWords.length}`)
}
if (clipped.symbols.length !== 8) {
  throw new Error(`Expected symbols to clip to 8, got ${clipped.symbols.length}`)
}
if (clipped.symbols.some((symbol) => symbol.scriptures.length > 3)) {
  throw new Error('Expected scriptures to clip to 3')
}

const styleRules = interpretationStyleRules()
for (const phrase of [
  ...PREFERRED_TENTATIVE_PHRASES,
  ...BANNED_COMMAND_PHRASES,
  ...BANNED_CALLING_PHRASES,
  ...BANNED_CERTAINTY_PHRASES,
  ...BANNED_COUNSELING_PHRASES,
  ...BANNED_DIRECTIVE_PHRASES,
  ...BANNED_PHRASE_VARIANTS,
  ...OVERLY_CERTAIN_PHRASES,
]) {
  if (!styleRules.includes(phrase)) {
    throw new Error(`Style rules are missing phrase: ${phrase}`)
  }
}
if (!styleRules.includes('Every symbolic meaning must be hedged')) {
  throw new Error('Style rules must require hedged symbolic meanings')
}
if (!styleRules.includes('meta-instructions')) {
  throw new Error('Style rules must forbid meta-instructions')
}
if (!styleRules.includes(PRAYER_AND_COUNSEL_ENCOURAGEMENT)) {
  throw new Error('Style rules are missing the prayer and counsel encouragement')
}
if (!INTERPRETATION_FIELD_DESCRIPTIONS.interpretation.includes('Reflections and prayer prompts')) {
  throw new Error('Interpretation field description should stay tentative reflection')
}

console.log('disciple schema sample validated')
