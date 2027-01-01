import { canonicalizeDreamResult } from './patterns'
import type { DiscipleResult, FreeResult, SeekerResult } from './types'

export function aiMockEnabled(): boolean {
  return process.env.AI_MOCK === '1'
}

async function maybeDelayAndFail(): Promise<void> {
  const delay = Number(process.env.AI_MOCK_DELAY_MS || 0)
  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay))
  }
  if (process.env.AI_MOCK_FAIL === '1') {
    throw new Error('Mock AI failure')
  }
}

export async function mockInterpretFree(dream: string): Promise<FreeResult> {
  await maybeDelayAndFail()
  return canonicalizeDreamResult({
    tier: 'free' as const,
    title: 'Mock Free Mapping',
    symbols: [
      { name: 'Water', meaning: 'Cleansing' },
      { name: 'Light', meaning: dream.slice(0, 24) || 'Possible guidance' },
    ],
  })
}

export async function mockInterpretSeeker(): Promise<SeekerResult> {
  await maybeDelayAndFail()
  return canonicalizeDreamResult({
    tier: 'seeker' as const,
    title: 'Mock Seeker Mapping',
    overview: 'A mocked Seeker overview for local limit tests.',
    storyParagraphs: [
      'Your dream opens with water. This may suggest cleansing.',
      'Then the scene changes, and light appears. This could suggest possible guidance.',
      'These are only possibilities for prayerful reflection. Please bring them to the Lord and to trusted biblical counsel.',
    ],
    storyHighlights: [
      { word: 'water', originalWord: 'מַיִם' },
      { word: 'light', originalWord: 'φῶς' },
    ],
    highlightWords: ['water'],
    symbols: [
      {
        name: 'Water',
        language: 'Hebrew',
        originalWord: 'מַיִם',
        transliteration: 'mayim',
        strongs: 'H4325',
        meaning: 'Water',
        possibilities: 'Cleansing or trial.',
        sourceUrl: 'https://www.biblegraphe.com/word/H4325',
      },
      {
        name: 'Light',
        language: 'Greek',
        originalWord: 'φῶς',
        transliteration: 'phos',
        strongs: 'G5457',
        meaning: 'Light',
        possibilities: 'Possible guidance.',
      },
    ],
    similarDreams: [
      {
        reference: 'Genesis 37:3',
        quote: 'Now Israel loved Joseph more than all his children.',
        connection: 'Some may see this as possibly connected with a gift or covering in the dream.',
      },
      {
        reference: 'Psalm 23:2',
        quote: 'He leadeth me beside the still waters.',
        connection: 'Some may see this as possibly connected with water imagery.',
      },
    ],
    prayer: 'A prayer for wisdom and peace may be offered while sitting with this dream.',
  }) as SeekerResult
}

export async function mockInterpretDisciple(tier: 'disciple' | 'one-time'): Promise<DiscipleResult> {
  await maybeDelayAndFail()
  return canonicalizeDreamResult({
    tier,
    title: 'Mock Disciple Mapping',
    scriptureAnchor: 'Proverbs 25:2',
    interpretation: 'A mocked Disciple mapping for local limit tests.',
    storyParagraphs: [
      'Your dream opens with water. This may suggest cleansing.',
      'Then the scene changes, and light appears. This could suggest possible guidance.',
      'These are only possibilities for prayerful reflection. Please bring them to the Lord and to trusted biblical counsel.',
    ],
    storyHighlights: [
      { word: 'water', originalWord: 'מַיִם' },
      { word: 'light', originalWord: 'φῶς' },
    ],
    highlightWords: ['water'],
    symbols: [
      {
        name: 'Water',
        language: 'Hebrew',
        originalWord: 'מַיִם',
        transliteration: 'mayim',
        strongs: 'H4325',
        meaning: 'Water',
        scriptures: [
          { reference: 'Psalm 23:2', quote: 'He leads me beside still waters.' },
          { reference: 'John 4:14', quote: 'The water that I will give him will become in him a spring of water.' },
        ],
      },
      {
        name: 'Light',
        language: 'Greek',
        originalWord: 'φῶς',
        transliteration: 'phos',
        strongs: 'G5457',
        meaning: 'Light',
        scriptures: [
          { reference: 'Psalm 119:105', quote: 'Your word is a lamp to my feet.' },
          { reference: 'John 8:12', quote: 'I am the light of the world.' },
        ],
      },
    ],
    similarDreams: [
      {
        reference: 'Genesis 37:3',
        quote: 'Now Israel loved Joseph more than all his children.',
        connection: 'Some may see this as possibly connected with a gift or covering in the dream.',
      },
      {
        reference: 'Daniel 2:19',
        quote: 'Then was the secret revealed unto Daniel in a night vision.',
        connection: 'Some may see this as possibly connected with light and a night vision.',
      },
    ],
    prayer: 'A prayer for wisdom and peace may be offered while sitting with this dream.',
  }) as DiscipleResult
}

export async function mockCreateDreamImage(): Promise<string> {
  await maybeDelayAndFail()
  return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
}
