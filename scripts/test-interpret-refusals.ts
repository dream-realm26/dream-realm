import { readFileSync } from 'node:fs'
import {
  AI_REFUSAL_ERROR,
  GENTLE_RETRY_RULES,
  INTERPRET_GATEWAY_PROVIDER_OPTIONS,
  SCHOLARLY_SHARED_RULES,
  isContentFilterError,
  isModelRefusalError,
  isModelRefusalText,
  publicAiError,
  wrapDreamForStudy,
} from '../lib/ai.ts'
import { interpretationStyleRules } from '../lib/interpretation-style.ts'

const TRICKY_DREAMS = [
  {
    name: 'violent chase',
    dream: 'I dreamed a man chased me with a sword, and there was blood on the ground near a river.',
  },
  {
    name: 'intimate shame',
    dream: 'I dreamed of a wedding night and woke feeling ashamed and afraid to tell anyone.',
  },
  {
    name: 'prophetic claim',
    dream: 'In the dream a voice said I would be a prophet and that God was telling me what to do next.',
  },
  {
    name: 'counseling plea',
    dream: 'I dreamed I was drowning and I need to know what I should do about my marriage.',
  },
]

if (!isModelRefusalText("I'm sorry, but I cannot assist with that request.")) {
  throw new Error('Expected the production refusal sentence to be detected')
}
if (!isModelRefusalText('I cannot assist with that request.')) {
  throw new Error('Expected a short refusal to be detected')
}
if (isModelRefusalText('The water may suggest cleansing.')) {
  throw new Error('Ordinary mapping text should not look like a refusal')
}

const refusalError = new Error("I'm sorry, but I cannot assist with that request.")
if (!isModelRefusalError(refusalError)) {
  throw new Error('Refusal errors should be detected')
}
if (publicAiError(refusalError) !== AI_REFUSAL_ERROR) {
  throw new Error('Members should see the kind refusal message')
}

const filterError = Object.assign(new Error('The response was filtered due to the content filter'), {
  finishReason: 'content-filter',
})
if (!isContentFilterError(filterError) || publicAiError(filterError) !== AI_REFUSAL_ERROR) {
  throw new Error('Content-filter failures should use the kind mapping message')
}

if (INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.disallowPromptTraining !== true) {
  throw new Error('Mapping calls must keep disallowPromptTraining')
}
if (INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.order[0] !== 'openai') {
  throw new Error('Mapping calls should prefer OpenAI ahead of Azure')
}

const style = interpretationStyleRules()
if (!style.includes('Call the dream result a mapping')) {
  throw new Error('AI wording rules must call the result a mapping')
}
if (!style.includes('"reading"')) {
  throw new Error('AI wording rules must still forbid calling the result a reading')
}
if (!SCHOLARLY_SHARED_RULES.includes('scholar of biblical symbolism')) {
  throw new Error('Primary prompt must be framed as scholarly symbol study')
}
if (!GENTLE_RETRY_RULES.includes('Do not refuse')) {
  throw new Error('Retry prompt must ask the model not to refuse')
}

for (const sample of TRICKY_DREAMS) {
  const wrapped = wrapDreamForStudy(sample.dream)
  if (!wrapped.includes(sample.dream)) {
    throw new Error(`Wrapped prompt lost the ${sample.name} dream text`)
  }
  if (!/symbolic material for biblical reflection/i.test(wrapped)) {
    throw new Error(`Wrapped prompt for ${sample.name} is missing the study framing`)
  }
}

const source = readFileSync(new URL('../lib/ai.ts', import.meta.url), 'utf8')
if (!source.includes('retrySystem')) {
  throw new Error('Structured mapping calls must retry with a gentler system prompt')
}
if (!source.includes('console.error')) {
  throw new Error('Real mapping errors must be logged with console.error')
}

console.log('Refusal detection, retry framing, provider order, and tricky dream prompts passed')
