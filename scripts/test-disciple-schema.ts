import { z } from 'zod'
import { clipDiscipleOutput, discipleSchema, freeSchema, seekerSchema } from '../lib/ai.ts'
import {
  BANNED_CALLING_PHRASES,
  BANNED_CERTAINTY_PHRASES,
  BANNED_COMMAND_PHRASES,
  BANNED_COUNSELING_PHRASES,
  BANNED_DIRECTIVE_PHRASES,
  BANNED_PHRASE_VARIANTS,
  AVOIDED_FORTUNE_WORDS,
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
  similarDreams: [
    {
      reference: 'Psalm 23:2',
      quote: 'He leadeth me beside the still waters.',
      connection: 'Some may see this as possibly connected with the water in the dream.',
    },
  ],
  prayer: 'A prayer for wisdom and peace may be offered while sitting with this dream.',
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
  ...AVOIDED_FORTUNE_WORDS,
]) {
  if (!styleRules.includes(phrase)) {
    throw new Error(`Style rules are missing phrase: ${phrase}`)
  }
}
if (!styleRules.includes('Every symbolic meaning must be hedged')) {
  throw new Error('Style rules must require hedged symbolic meanings')
}
if (!styleRules.includes('Call the dream result a mapping')) {
  throw new Error('Style rules must tell the model to call the result a mapping')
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

function assertStrictRequired(schema: unknown, path: string) {
  if (!schema || typeof schema !== 'object') return
  const node = schema as {
    type?: unknown
    properties?: Record<string, unknown>
    required?: unknown
    items?: unknown
    anyOf?: unknown
    oneOf?: unknown
    allOf?: unknown
    additionalProperties?: unknown
    $defs?: Record<string, unknown>
    definitions?: Record<string, unknown>
  }

  if (node.properties) {
    const keys = Object.keys(node.properties)
    if (!Array.isArray(node.required)) {
      throw new Error(`${path}: required must be an array listing every property`)
    }
    const required = new Set(node.required.filter((key): key is string => typeof key === 'string'))
    const missing = keys.filter((key) => !required.has(key))
    if (missing.length > 0) {
      throw new Error(`${path}: required is missing ${missing.join(', ')}`)
    }
    for (const [key, value] of Object.entries(node.properties)) {
      assertStrictRequired(value, `${path}.${key}`)
    }
  }

  if (node.items) assertStrictRequired(node.items, `${path}[]`)
  if (node.additionalProperties && typeof node.additionalProperties === 'object') {
    assertStrictRequired(node.additionalProperties, `${path}{}`)
  }
  for (const group of [node.anyOf, node.oneOf, node.allOf]) {
    if (Array.isArray(group)) {
      group.forEach((entry, index) => assertStrictRequired(entry, `${path}|${index}`))
    }
  }
  for (const defs of [node.$defs, node.definitions]) {
    if (!defs) continue
    for (const [key, value] of Object.entries(defs)) {
      assertStrictRequired(value, `${path}#${key}`)
    }
  }
}

for (const [name, schema] of [
  ['freeSchema', freeSchema],
  ['seekerSchema', seekerSchema],
  ['discipleSchema', discipleSchema],
] as const) {
  assertStrictRequired(z.toJSONSchema(schema), name)
}

const emptyExtras = discipleSchema.parse({
  ...sample,
  similarDreams: [],
  prayer: null,
})
if (emptyExtras.similarDreams.length !== 0 || emptyExtras.prayer !== null) {
  throw new Error('Empty similarDreams and a null prayer must remain valid')
}

console.log('disciple schema sample validated')
console.log('structured-output schemas require every property')
