import { readFileSync } from 'node:fs'
import {
  FALLBACK_GATEWAY_PROVIDER_OPTIONS,
  GATEWAY_PROVIDER_OPTIONS,
  IMAGE_PROVIDER_OPTIONS,
  INTERPRET_GATEWAY_PROVIDER_OPTIONS,
  LAST_RESORT_GATEWAY_PROVIDER_OPTIONS,
} from '../lib/ai.ts'
import { bibleLookupPayloadContainsDream, sanitizeBibleGrapheArgs } from '../lib/bible-privacy.ts'
import { FAQ_GROUPS, faqJsonLd } from '../lib/faq.ts'
import { redactFreeResultForClient } from '../lib/free-result-privacy.ts'

if (GATEWAY_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Interpretation calls must disallow prompt training')
}
if (IMAGE_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Dream image calls must disallow prompt training')
}
if (INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Mapping calls must disallow prompt training')
}
if (INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.only[0] !== 'xai' || INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.only.length !== 1) {
  throw new Error('Mapping calls must route only to xAI')
}
if (FALLBACK_GATEWAY_PROVIDER_OPTIONS.gateway.only[0] !== 'openai' || FALLBACK_GATEWAY_PROVIDER_OPTIONS.gateway.only.length !== 1) {
  throw new Error('Fallback mapping calls must route only to OpenAI')
}
if (FALLBACK_GATEWAY_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Fallback mapping calls must disallow prompt training')
}
if (LAST_RESORT_GATEWAY_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Last-resort mapping calls must disallow prompt training')
}

const source = readFileSync(new URL('../lib/ai.ts', import.meta.url), 'utf8')
if (!source.includes('providerOptions: interpretProviderOptions(attempt.model)')) {
  throw new Error('generateText interpretations must pass the gateway provider options')
}
if (source.includes("'azure'") || source.includes('"azure"')) {
  throw new Error('Mapping calls must not route to Azure')
}
if (!source.includes('providerOptions: IMAGE_PROVIDER_OPTIONS')) {
  throw new Error('generateImage must pass the gateway provider options')
}
if (!source.includes('disallowPromptTraining: true')) {
  throw new Error('lib/ai.ts is missing disallowPromptTraining')
}

const privacy = FAQ_GROUPS.find((group) => group.heading === 'Privacy')
const training = privacy?.items.find((item) => item.question === 'Is my dream used to train AI?')
if (!training) throw new Error('FAQ is missing the training question')
const json = faqJsonLd()
if (!json.mainEntity.some((item) => item.name === 'Is my dream used to train AI?' && item.acceptedAnswer.text === training.answer)) {
  throw new Error('FAQ JSON-LD is missing the training answer')
}

const dream = 'I dreamed I was standing in a locked garden and heard my mother calling my name.'
const lookupPayloads = [
  sanitizeBibleGrapheArgs('lookup_passage', { reference: 'John 3:16', translation: 'kjv' }),
  sanitizeBibleGrapheArgs('get_cross_references', { reference: 'Psalm 23:2', kind: 'all', translation: 'kjv', limit: 5 }),
  sanitizeBibleGrapheArgs('lookup_word', { query: 'H4325', lang: 'he' }),
  sanitizeBibleGrapheArgs('search_scripture', { query: 'still waters', lang: 'en', translation: 'kjv', tier: 'exact', limit: 5 }),
  sanitizeBibleGrapheArgs('search_scripture', { query: 'wheat', lang: 'en', translation: 'kjv', tier: 'all', limit: 8 }),
  sanitizeBibleGrapheArgs('lookup_word', { query: 'H2406', lang: 'he' }),
]
for (const payload of lookupPayloads) {
  if (bibleLookupPayloadContainsDream(payload, dream)) {
    throw new Error('Bible Graphe lookups must never include a member dream')
  }
  if ('include_interlinear' in payload) {
    throw new Error('Bible Graphe lookups must not pass include_interlinear')
  }
  if ('translation' in payload && payload.translation !== 'kjv') {
    throw new Error('Bible Graphe lookups must stay on the KJV')
  }
}

let rejectedDream = false
try {
  sanitizeBibleGrapheArgs('search_scripture', { query: dream, lang: 'en', translation: 'kjv' })
} catch {
  rejectedDream = true
}
if (!rejectedDream) {
  throw new Error('A dream description must not be accepted as a Bible Graphe search term')
}

const lookupSource = readFileSync(new URL('../lib/bible-lookup.ts', import.meta.url), 'utf8')
const grapheSource = readFileSync(new URL('../lib/bible-graphe.ts', import.meta.url), 'utf8')
if (/\bdream:\s*string\b/.test(lookupSource) || grapheSource.includes('wrapDreamForStudy') || lookupSource.includes('wrapDreamForStudy')) {
  throw new Error('Bible lookup modules must not receive dream text')
}

const publicFree = redactFreeResultForClient({
  tier: 'free',
  title: 'Garden Gate and a Lamp',
  symbols: [
    { name: 'Water', meaning: 'Cleansing' },
    { name: 'SecretGate', meaning: 'Hidden meaning alpha' },
  ],
})
const publicFreeJson = JSON.stringify(publicFree)
if (!publicFreeJson.includes('Water') || !publicFreeJson.includes('Cleansing')) {
  throw new Error('Free mappings must still send the first symbol card to the client')
}
if (publicFreeJson.includes('SecretGate') || publicFreeJson.includes('Hidden meaning alpha')) {
  throw new Error('Free mappings must not send later symbol cards to the client')
}

console.log('AI calls disallow prompt training and the FAQ matches')
console.log('Bible Graphe lookups send only references, words, or search terms')
console.log('Free mappings send only the first symbol card to the client')
