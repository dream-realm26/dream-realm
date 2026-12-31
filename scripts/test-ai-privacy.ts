import { readFileSync } from 'node:fs'
import { GATEWAY_PROVIDER_OPTIONS, IMAGE_PROVIDER_OPTIONS, INTERPRET_GATEWAY_PROVIDER_OPTIONS } from '../lib/ai.ts'
import { FAQ_GROUPS, faqJsonLd } from '../lib/faq.ts'

if (GATEWAY_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Interpretation calls must disallow prompt training')
}
if (IMAGE_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Dream image calls must disallow prompt training')
}
if (INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Mapping calls must disallow prompt training')
}
if (INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.order[0] !== 'openai') {
  throw new Error('Mapping calls must prefer OpenAI before Azure')
}

const source = readFileSync(new URL('../lib/ai.ts', import.meta.url), 'utf8')
if (!source.includes('providerOptions: INTERPRET_PROVIDER_OPTIONS')) {
  throw new Error('generateText interpretations must pass the gateway provider options')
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

console.log('AI calls disallow prompt training and the FAQ matches')
