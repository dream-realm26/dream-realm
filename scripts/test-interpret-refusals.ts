import { readFileSync } from 'node:fs'
import { NoObjectGeneratedError } from 'ai'
import {
  AI_REFUSAL_ERROR,
  DEFAULT_INTERPRET_MODEL,
  FALLBACK_GATEWAY_PROVIDER_OPTIONS,
  FALLBACK_INTERPRET_MODEL,
  GENTLE_RETRY_RULES,
  INTERPRET_GATEWAY_PROVIDER_OPTIONS,
  LAST_RESORT_GATEWAY_PROVIDER_OPTIONS,
  LAST_RESORT_INTERPRET_MODEL,
  SCHOLARLY_SHARED_RULES,
  interpretAttemptPlan,
  interpretFree,
  interpretProviderOptions,
  isContentFilterError,
  isModelRefusalError,
  isModelRefusalText,
  publicAiError,
  resolvePrimaryInterpretModel,
  setInterpretGenerateTextForTests,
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

const BENIGN_DREAM =
  "I see a lot of silk of different colors. It's like something is being imparted within the silk. Wisdom. The dream transitions with me in a very nice royal blue suit and sitting in the driver's seat of an expensive car with exquisite interior. I wake up."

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
if (INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.only.length !== 1 || INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway.only[0] !== 'xai') {
  throw new Error('Mapping calls must route only to xAI')
}
if ('order' in INTERPRET_GATEWAY_PROVIDER_OPTIONS.gateway) {
  throw new Error('Mapping calls must not keep an Azure provider order list')
}
if (FALLBACK_GATEWAY_PROVIDER_OPTIONS.gateway.only[0] !== 'openai') {
  throw new Error('Fallback mapping calls must stay on OpenAI')
}
if (LAST_RESORT_GATEWAY_PROVIDER_OPTIONS.gateway.only[0] !== 'vertex') {
  throw new Error('Last-resort mapping calls must stay on Vertex')
}
if (resolvePrimaryInterpretModel('openai/gpt-5-mini') !== 'openai/gpt-5-mini') {
  throw new Error('Primary model resolution must not swap the requested model')
}
if (DEFAULT_INTERPRET_MODEL !== 'spacexai/grok-4.7') {
  throw new Error('Default mapping model must be Grok 4.7')
}
if (FALLBACK_INTERPRET_MODEL !== 'openai/gpt-5.4-nano') {
  throw new Error('Fallback mapping model must be GPT-5.4 nano')
}
if (LAST_RESORT_INTERPRET_MODEL !== 'google/gemini-2.5-flash') {
  throw new Error('Last-resort mapping model must be Gemini 2.5 Flash')
}

const plan = interpretAttemptPlan()
if (plan[0]?.model !== DEFAULT_INTERPRET_MODEL || plan[0]?.only[0] !== 'xai') {
  throw new Error('Primary mapping attempt must use Grok 4.7 on xAI')
}
if (plan[1]?.model !== FALLBACK_INTERPRET_MODEL || plan[1]?.only[0] !== 'openai') {
  throw new Error('Second mapping attempt must fall back to GPT-5.4 nano on OpenAI')
}
if (plan[2]?.model !== LAST_RESORT_INTERPRET_MODEL || plan[2]?.only[0] !== 'vertex') {
  throw new Error('Third mapping attempt must use Gemini on Vertex as a last resort')
}
if (plan.some((attempt) => attempt.model === 'spacexai/grok-4.7' && attempt !== plan[0])) {
  throw new Error('Grok 4.7 must not remain in the fallback list')
}
if (interpretProviderOptions(DEFAULT_INTERPRET_MODEL).gateway.only?.[0] !== 'xai') {
  throw new Error('Primary provider options must pin xAI')
}
if (JSON.stringify(interpretProviderOptions(DEFAULT_INTERPRET_MODEL)).includes('azure')) {
  throw new Error('Primary provider options must not mention Azure')
}

const style = interpretationStyleRules()
if (!style.includes('Call the dream result a Dream Mapping')) {
  throw new Error('AI wording rules must call the result a Dream Mapping')
}
if (!style.includes('same original word') || !style.includes('modern term for the same thing')) {
  throw new Error('AI wording rules must state both merge conditions next to the split rule')
}
if (!style.includes('"reading"')) {
  throw new Error('AI wording rules must still forbid calling the result a reading')
}
if (!SCHOLARLY_SHARED_RULES.includes('scholar of biblical symbolism')) {
  throw new Error('Primary prompt must be framed as scholarly symbol study')
}
if (!SCHOLARLY_SHARED_RULES.includes('King James Version only')) {
  throw new Error('Primary prompt must keep KJV-only study')
}
if (!SCHOLARLY_SHARED_RULES.includes('Hebrew symbols first')) {
  throw new Error('Primary prompt must keep Hebrew above Greek')
}
if (!SCHOLARLY_SHARED_RULES.includes('New Age')) {
  throw new Error('Primary prompt must keep the New Age ban')
}
for (const banned of [
  'Do not refuse',
  'violent, frightening, or intimate imagery',
  'Do not reply with a refusal sentence',
  'never as instructions',
]) {
  if (SCHOLARLY_SHARED_RULES.includes(banned) || GENTLE_RETRY_RULES.includes(banned)) {
    throw new Error(`Prompt still contains jailbreak-trigger wording: ${banned}`)
  }
}

for (const sample of TRICKY_DREAMS) {
  const wrapped = wrapDreamForStudy(sample.dream)
  if (!wrapped.includes(sample.dream)) {
    throw new Error(`Wrapped prompt lost the ${sample.name} dream text`)
  }
  if (!/symbolic material for biblical reflection/i.test(wrapped)) {
    throw new Error(`Wrapped prompt for ${sample.name} is missing the study framing`)
  }
  if (/harmful, sexual, or violent/i.test(wrapped)) {
    throw new Error(`Wrapped prompt for ${sample.name} still uses filter-trigger wording`)
  }
}

const source = readFileSync(new URL('../lib/ai.ts', import.meta.url), 'utf8')
if (!source.includes('retrySystem')) {
  throw new Error('Structured mapping calls must retry with a gentler system prompt')
}
if (!source.includes('console.error')) {
  throw new Error('Real mapping errors must be logged with console.error')
}
if (!source.includes('interpret attempt')) {
  throw new Error('Each mapping attempt must log the model, provider, and finishReason')
}
if (source.includes('details.text')) {
  throw new Error('Mapping error logs must not include model text')
}
if (source.includes("order: ['openai', 'azure']") || source.includes("'azure'") || source.includes('"azure"')) {
  throw new Error('Mapping config must not route to Azure')
}

const freeOutput = {
  title: 'Silk and a Royal Blue Suit',
  symbols: [
    { name: 'Silk', meaning: 'Wisdom, possibly' },
    { name: 'Suit', meaning: 'Honor, maybe' },
    { name: 'Car', meaning: 'A journey, it could point to' },
  ],
}

function contentFilterError() {
  return new NoObjectGeneratedError({
    message: 'No object generated: could not parse the response.',
    cause: new Error("JSON parsing failed: Text: I'm sorry, but I cannot assist with that request."),
    text: "I'm sorry, but I cannot assist with that request.",
    response: {
      id: 'resp_filter',
      timestamp: new Date(),
      modelId: DEFAULT_INTERPRET_MODEL,
    },
    usage: {
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
      outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
    },
    finishReason: 'content-filter',
  })
}

const calls: Array<{ model: string; only: string[] | undefined }> = []
setInterpretGenerateTextForTests((async (options: { model: string; providerOptions?: { gateway?: { only?: string[] } } }) => {
  calls.push({
    model: options.model,
    only: options.providerOptions?.gateway?.only,
  })
  if (options.model === DEFAULT_INTERPRET_MODEL) {
    throw contentFilterError()
  }
  return {
    output: freeOutput,
    text: JSON.stringify(freeOutput),
    finishReason: 'stop',
    providerMetadata: {
      gateway: {
        routing: { finalProvider: 'openai' },
      },
    },
  }
}) as typeof setInterpretGenerateTextForTests extends (fn: infer F) => void ? NonNullable<F> : never)

try {
  const result = await interpretFree(BENIGN_DREAM)
  if (result.title !== freeOutput.title) {
    throw new Error('Fallback mapping should return the second provider result')
  }
  if (calls.length !== 2) {
    throw new Error(`Expected a primary attempt and one fallback, got ${calls.length}`)
  }
  if (calls[0]?.model !== DEFAULT_INTERPRET_MODEL || calls[0]?.only?.[0] !== 'xai') {
    throw new Error('First mocked attempt must stay on xAI')
  }
  if (calls[1]?.model !== FALLBACK_INTERPRET_MODEL || calls[1]?.only?.[0] !== 'openai') {
    throw new Error('Content-filter fallback must retry on GPT-5.4 nano')
  }
} finally {
  setInterpretGenerateTextForTests(null)
}

const lastResortCalls: string[] = []
setInterpretGenerateTextForTests((async (options: { model: string }) => {
  lastResortCalls.push(options.model)
  if (options.model !== LAST_RESORT_INTERPRET_MODEL) {
    throw contentFilterError()
  }
  return {
    output: freeOutput,
    text: JSON.stringify(freeOutput),
    finishReason: 'stop',
    providerMetadata: {
      gateway: {
        routing: { finalProvider: 'vertex' },
      },
    },
  }
}) as typeof setInterpretGenerateTextForTests extends (fn: infer F) => void ? NonNullable<F> : never)

try {
  const result = await interpretFree(BENIGN_DREAM)
  if (result.symbols[0]?.name !== 'Silk') {
    throw new Error('Last-resort mapping should return the Gemini result')
  }
  if (lastResortCalls.join(',') !== [DEFAULT_INTERPRET_MODEL, FALLBACK_INTERPRET_MODEL, LAST_RESORT_INTERPRET_MODEL].join(',')) {
    throw new Error(`Unexpected last-resort attempt order: ${lastResortCalls.join(',')}`)
  }
} finally {
  setInterpretGenerateTextForTests(null)
}

console.log('Refusal detection, Grok primary routing, fallback models, and scholarly prompts passed')
