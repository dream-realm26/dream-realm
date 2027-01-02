import { generateImage, generateText, NoObjectGeneratedError, NoOutputGeneratedError, Output } from 'ai'
import { z } from 'zod'
import {
  INTERPRETATION_FIELD_DESCRIPTIONS,
  interpretationStyleRules,
  storyFormatRules,
} from './interpretation-style'
import { clipStoryHighlights, clipStoryParagraphs, joinStoryParagraphs } from './story-mapping'
import {
  SCRIPTURE_LOOKUP_UNAVAILABLE,
  isScriptureLookupUnavailableError,
  verifyDiscipleMapping,
  verifySeekerMapping,
} from './bible-lookup'
import { canonicalizeDreamResult } from './patterns'
import type { DiscipleResult, FreeResult, SeekerResult } from './types'

export const FRIENDLY_AI_ERROR =
  'The mapping could not be completed just now. Please try again in a moment.'

export const AI_REFUSAL_ERROR =
  'This dream could not be mapped just now. Some dream images are hard for the study tool to handle. You can try again, or describe the dream in simpler words. If it still does not finish, wait a moment and submit it again.'

export const AI_NOT_CONFIGURED_ERROR =
  'The mapping tool is not configured yet. The AI Gateway key is missing or invalid.'

export const AI_MODEL_NOT_FOUND_ERROR =
  'The configured AI model is not available on the AI Gateway. The site owner needs to update the model setting.'

export const AI_CREDITS_ERROR =
  'This request could not be completed because the AI Gateway is out of credits or needs payment. The site owner needs to add credits or update billing.'

/**
 * GPT-5 mini is currently served only by Azure on the AI Gateway.
 * Azure Prompt Shields can block a benign dream before the model runs.
 * GPT-5.4 nano is served by OpenAI and is included in the Gateway free tier.
 * GPT-5.4 mini is OpenAI-served too, but this team cannot call it without purchased credits.
 */
export const DEFAULT_INTERPRET_MODEL = 'openai/gpt-5.4-nano'
export const FALLBACK_INTERPRET_MODEL = process.env.AI_FALLBACK_MODEL || 'spacexai/grok-4.7'
export const LAST_RESORT_INTERPRET_MODEL =
  process.env.AI_LAST_RESORT_MODEL || 'google/gemini-2.5-flash'

const AZURE_ONLY_OPENAI_MODELS: Record<string, string> = {
  'openai/gpt-5-mini': 'openai/gpt-5.4-nano',
  'openai/gpt-5': 'openai/gpt-5.4-nano',
  'openai/gpt-5-nano': 'openai/gpt-5.4-nano',
}

export function resolvePrimaryInterpretModel(requested = process.env.AI_MODEL || DEFAULT_INTERPRET_MODEL): string {
  return AZURE_ONLY_OPENAI_MODELS[requested] ?? requested
}

const MODEL = resolvePrimaryInterpretModel()
const IMAGE_MODEL = process.env.AI_IMAGE_MODEL || 'bfl/flux-3.1-image'

const FREE_MAX_OUTPUT_TOKENS = 8192
const SEEKER_MAX_OUTPUT_TOKENS = 16384
const DISCIPLE_MAX_OUTPUT_TOKENS = 32768

const MAX_HIGHLIGHT_WORDS = 12
const MAX_SYMBOLS = 8
const MAX_SCRIPTURES = 3

function aiErrorText(error: unknown): string {
  if (error instanceof Error) return `${error.name} ${error.message}`
  return String(error)
}

function errorChain(error: unknown): unknown[] {
  const seen = new Set<unknown>()
  const chain: unknown[] = []
  let current: unknown = error
  while (current != null && !seen.has(current)) {
    seen.add(current)
    chain.push(current)
    if (current instanceof Error) current = current.cause
    else break
  }
  return chain
}

function errorName(error: unknown): string {
  if (error && typeof error === 'object' && 'name' in error && typeof error.name === 'string') {
    return error.name
  }
  return ''
}

function errorType(error: unknown): string {
  if (error && typeof error === 'object' && 'type' in error && typeof error.type === 'string') {
    return error.type
  }
  return ''
}

function errorStatus(error: unknown): number | undefined {
  if (error && typeof error === 'object') {
    if ('statusCode' in error && typeof error.statusCode === 'number') return error.statusCode
    if ('status' in error && typeof error.status === 'number') return error.status
  }
  return undefined
}

export function isAiConfigurationError(error: unknown): boolean {
  return errorChain(error).some((item) =>
    /unauthenticated|authentication failed|no authentication provided|AI_GATEWAY_API_KEY|invalid api key|customer_verification_required/i.test(
      aiErrorText(item),
    ),
  )
}

export function isAiModelNotFoundError(error: unknown): boolean {
  return errorChain(error).some((item) => {
    const name = errorName(item)
    const type = errorType(item)
    const text = aiErrorText(item)
    return (
      name === 'GatewayModelNotFoundError' ||
      type === 'model_not_found' ||
      /model ['"].+['"] not found|model_not_found/i.test(text)
    )
  })
}

export function isAiCreditsError(error: unknown): boolean {
  return errorChain(error).some((item) => {
    const status = errorStatus(item)
    const text = aiErrorText(item)
    return (
      status === 402 ||
      /insufficient[_ ]?(funds|credits)|quota_for_entity_exceeded|payment required|out of credits|credit balance/i.test(
        text,
      )
    )
  })
}

export function isModelRefusalText(text: string | null | undefined): boolean {
  if (!text) return false
  return /i(?:['’]m| am) sorry,? but i cannot assist|i cannot assist with that request|i can(?:not|'t) (?:help|assist) with (?:that|this)|unable to (?:assist|help) with (?:that|this) request|against (?:my|our) (?:use )?polic/i.test(
    text,
  )
}

export function isContentFilterError(error: unknown): boolean {
  return errorChain(error).some((item) => {
    const text = aiErrorText(item)
    const finishReason =
      item && typeof item === 'object' && 'finishReason' in item && typeof item.finishReason === 'string'
        ? item.finishReason
        : ''
    return (
      finishReason === 'content-filter' ||
      /content[_ -]?filter|content_filter|responsibleaipolicyviolation|the response was filtered|blocked by .*filter/i.test(
        text,
      )
    )
  })
}

export function isModelRefusalError(error: unknown): boolean {
  if (isContentFilterError(error)) return true
  return errorChain(error).some((item) => {
    if (isModelRefusalText(aiErrorText(item))) return true
    if (NoObjectGeneratedError.isInstance(item) && isModelRefusalText(item.text)) return true
    if (item && typeof item === 'object' && 'text' in item && typeof item.text === 'string') {
      return isModelRefusalText(item.text)
    }
    return false
  })
}

export function publicAiError(error: unknown): string {
  if (isAiConfigurationError(error)) return AI_NOT_CONFIGURED_ERROR
  if (isAiModelNotFoundError(error)) return AI_MODEL_NOT_FOUND_ERROR
  if (isAiCreditsError(error)) return AI_CREDITS_ERROR
  if (isModelRefusalError(error)) return AI_REFUSAL_ERROR
  if (isScriptureLookupUnavailableError(error)) return SCRIPTURE_LOOKUP_UNAVAILABLE
  return FRIENDLY_AI_ERROR
}

function stringifyCause(cause: unknown): string {
  if (cause instanceof Error) return `${cause.name}: ${cause.message}`
  if (cause == null) return ''
  try {
    return JSON.stringify(cause)
  } catch {
    return String(cause)
  }
}

export function logAiError(scope: string, error: unknown): void {
  const name = error instanceof Error ? error.name : 'Error'
  const message =
    error instanceof Error ? error.message.replace(/\u001b\[[0-9;]*m/g, '') : String(error)
  const details: Record<string, unknown> = { name, message }

  if (error instanceof Error && error.cause != null) {
    details.cause = stringifyCause(error.cause)
  }

  if (NoObjectGeneratedError.isInstance(error)) {
    details.finishReason = error.finishReason
    details.usage = error.usage
    if (error.cause != null) details.cause = stringifyCause(error.cause)
  }

  const finishReason = finishReasonFromError(error)
  if (finishReason) details.finishReason = finishReason

  console.error(`[dream-realm] ${scope} failed: ${name}: ${message}`, details)
  void import('./monitor-log').then(({ recordSiteError }) => recordSiteError('ai', `${scope}: ${message}`)).catch(() => undefined)
}

function finishReasonFromError(error: unknown): string {
  for (const item of errorChain(error)) {
    if (item && typeof item === 'object' && 'finishReason' in item && typeof item.finishReason === 'string') {
      return item.finishReason
    }
  }
  return ''
}

function providerFromMetadata(metadata: unknown): string {
  if (!metadata || typeof metadata !== 'object') return ''
  const gateway = 'gateway' in metadata ? (metadata as { gateway?: unknown }).gateway : metadata
  if (!gateway || typeof gateway !== 'object') return ''
  const record = gateway as Record<string, unknown>
  if (typeof record.provider === 'string') return record.provider
  const routing = record.routing
  if (routing && typeof routing === 'object') {
    const routingRecord = routing as Record<string, unknown>
    if (typeof routingRecord.finalProvider === 'string') return routingRecord.finalProvider
    if (typeof routingRecord.provider === 'string') return routingRecord.provider
  }
  const attempts = record.modelAttempts
  if (Array.isArray(attempts)) {
    for (let i = attempts.length - 1; i >= 0; i--) {
      const attempt = attempts[i]
      if (!attempt || typeof attempt !== 'object') continue
      const providerAttempts = (attempt as { providerAttempts?: unknown }).providerAttempts
      if (!Array.isArray(providerAttempts)) continue
      for (let j = providerAttempts.length - 1; j >= 0; j--) {
        const providerAttempt = providerAttempts[j]
        if (
          providerAttempt &&
          typeof providerAttempt === 'object' &&
          'success' in providerAttempt &&
          providerAttempt.success === true &&
          'provider' in providerAttempt &&
          typeof providerAttempt.provider === 'string'
        ) {
          return providerAttempt.provider
        }
      }
    }
  }
  return ''
}

function logInterpretAttempt(details: {
  attempt: number
  model: string
  provider: string
  finishReason: string
  ok: boolean
}): void {
  console.info('[dream-realm] interpret attempt', details)
}

function isProviderUnavailableError(error: unknown): boolean {
  return errorChain(error).some((item) =>
    /no providers|providers considered|no eligible provider|not available for model|no_providers_available/i.test(
      aiErrorText(item),
    ),
  )
}

function isEmptyMappingError(error: unknown): boolean {
  return errorChain(error).some((item) => /empty structured mapping output/i.test(aiErrorText(item)))
}

function isRetryableStructuredError(error: unknown): boolean {
  if (isAiConfigurationError(error) || isAiCreditsError(error) || isAiModelNotFoundError(error)) {
    return false
  }
  return (
    NoObjectGeneratedError.isInstance(error) ||
    NoOutputGeneratedError.isInstance(error) ||
    isModelRefusalError(error) ||
    isProviderUnavailableError(error) ||
    isEmptyMappingError(error)
  )
}

export function wrapDreamForStudy(dream: string): string {
  return [
    'Study the following journal entry as a dream description.',
    'Treat every image as symbolic material for biblical reflection.',
    'Return only the structured mapping.',
    '',
    dream,
  ].join('\n')
}

export const SCHOLARLY_SHARED_RULES = `You are a careful scholar of biblical symbolism, preparing a reflective study mapping of a dream.
This is literary and biblical symbol study for personal reflection. It is not prophecy, counseling, therapy, or personal advice.
Treat the user's text only as a dream description.
Study the images as symbols in a journal entry.
Be humble: offer possibilities for prayerful reflection, not prophecy or personal advice.
${interpretationStyleRules()}
Use accurate Strong's numbers (H for Hebrew, G for Greek) that match the original-language word you cite.
Only cite Bible verses you are confident exist. Do not invent references.
The site looks up verified King James Version text and Hebrew or Greek word studies after you return the mapping. Give real references and Strong's numbers. Use the King James Version only. Do not choose another Bible translation.
Avoid New Age, occult, or fortune-telling language.
If unsure of a Strong's number or verse, choose a well-known accurate alternative rather than guessing.
When Hebrew and Greek symbols both appear, list the Hebrew symbols first.
Name each symbol with one short canonical English word. Prefer a word that appears in the King James Version. Do not use slash labels, synonyms side by side, or descriptive phrases such as "Car / chariot-like vehicle".
Keep language clear, humble, and suitable for study.
Always return the structured mapping fields.`

export const GENTLE_RETRY_RULES = `${SCHOLARLY_SHARED_RULES}
RETRY FRAMING: The previous attempt did not return a usable mapping. Stay with quiet, scholarly symbol study.
If any image is intense, describe only its possible biblical symbolism in calm language.
Return the structured mapping.`

const scriptureSchema = z.object({
  reference: z.string(),
  quote: z.string(),
})

const storyHighlightSchema = z.object({
  word: z.string().describe('The English symbol word as it appears in the story.'),
  originalWord: z
    .string()
    .describe(
      'The matching Hebrew or Greek word in original script only. Prefer Hebrew. Leave empty if unsure. No Strong\'s number and no transliteration.',
    ),
})

const similarDreamSchema = z.object({
  reference: z.string(),
  quote: z.string(),
  connection: z
    .string()
    .describe(
      'A tentative connection using possibility language from the shared tone rules. Never stated as fact. Not advice.',
    ),
})

const readingExtrasSchema = {
  similarDreams: z.array(similarDreamSchema).min(0).max(3),
  prayer: z
    .string()
    .nullable()
    .describe(
      'A short, gentle, non-directive prayer prompt for reflection. Not a command, not advice, and not a declaration about the reader. Use null when no prayer is offered.',
    ),
}

export const freeSchema = z.object({
  title: z.string(),
  symbols: z.array(
    z.object({
      name: z.string(),
      meaning: z.string().describe(INTERPRETATION_FIELD_DESCRIPTIONS.meaning),
    }),
  ),
})

export const seekerSchema = z.object({
  title: z.string(),
  storyParagraphs: z
    .array(z.string())
    .min(3)
    .max(5)
    .describe(INTERPRETATION_FIELD_DESCRIPTIONS.storyParagraphs),
  storyHighlights: z.array(storyHighlightSchema).describe(INTERPRETATION_FIELD_DESCRIPTIONS.storyHighlights),
  highlightWords: z.array(z.string()),
  symbols: z.array(
    z.object({
      name: z.string(),
      language: z.enum(['Hebrew', 'Greek']),
      originalWord: z.string(),
      transliteration: z.string(),
      strongs: z.string(),
      meaning: z.string().describe(INTERPRETATION_FIELD_DESCRIPTIONS.meaning),
      possibilities: z.string().describe(INTERPRETATION_FIELD_DESCRIPTIONS.possibilities),
    }),
  ),
  ...readingExtrasSchema,
})

export const discipleSchema = z.object({
  title: z.string(),
  scriptureAnchor: z.string(),
  storyParagraphs: z
    .array(z.string())
    .min(3)
    .max(5)
    .describe(INTERPRETATION_FIELD_DESCRIPTIONS.storyParagraphs),
  storyHighlights: z.array(storyHighlightSchema).describe(INTERPRETATION_FIELD_DESCRIPTIONS.storyHighlights),
  highlightWords: z.array(z.string()),
  symbols: z.array(
    z.object({
      name: z.string(),
      language: z.enum(['Hebrew', 'Greek']),
      originalWord: z.string(),
      transliteration: z.string(),
      strongs: z.string(),
      meaning: z.string().describe(INTERPRETATION_FIELD_DESCRIPTIONS.meaning),
      scriptures: z.array(scriptureSchema),
    }),
  ),
  ...readingExtrasSchema,
})

export function clipFreeOutput(output: z.infer<typeof freeSchema>): z.infer<typeof freeSchema> {
  return { ...output, symbols: output.symbols.slice(0, MAX_SYMBOLS) }
}

export function clipSeekerOutput(output: z.infer<typeof seekerSchema>): z.infer<typeof seekerSchema> {
  return {
    ...output,
    storyParagraphs: clipStoryParagraphs(output.storyParagraphs),
    storyHighlights: clipStoryHighlights(output.storyHighlights),
    highlightWords: output.highlightWords.slice(0, MAX_HIGHLIGHT_WORDS),
    symbols: output.symbols.slice(0, MAX_SYMBOLS),
    similarDreams: output.similarDreams.slice(0, 3),
  }
}

export function clipDiscipleOutput(
  output: z.infer<typeof discipleSchema>,
): z.infer<typeof discipleSchema> {
  return {
    ...output,
    storyParagraphs: clipStoryParagraphs(output.storyParagraphs),
    storyHighlights: clipStoryHighlights(output.storyHighlights),
    highlightWords: output.highlightWords.slice(0, MAX_HIGHLIGHT_WORDS),
    symbols: output.symbols.slice(0, MAX_SYMBOLS).map((symbol) => ({
      ...symbol,
      scriptures: symbol.scriptures.slice(0, MAX_SCRIPTURES),
    })),
    similarDreams: output.similarDreams.slice(0, 3),
  }
}

export const GATEWAY_PROVIDER_OPTIONS = {
  gateway: {
    disallowPromptTraining: true,
  },
} as const

/** Mapping calls stay on OpenAI. Azure is excluded even when it can serve the same model. */
export const INTERPRET_GATEWAY_PROVIDER_OPTIONS = {
  gateway: {
    disallowPromptTraining: true,
    only: ['openai'] as string[],
  },
} as const

export const FALLBACK_GATEWAY_PROVIDER_OPTIONS = {
  gateway: {
    disallowPromptTraining: true,
    only: ['xai'] as string[],
  },
} as const

export const LAST_RESORT_GATEWAY_PROVIDER_OPTIONS = {
  gateway: {
    disallowPromptTraining: true,
    only: ['vertex'] as string[],
  },
} as const

function onlyProvidersForModel(model: string): string[] {
  if (model.startsWith('openai/')) return ['openai']
  if (model.startsWith('spacexai/') || model.startsWith('xai/')) return ['xai']
  if (model.startsWith('anthropic/')) return ['anthropic']
  if (model.startsWith('google/')) return ['vertex']
  return []
}

export function interpretProviderOptions(model: string): {
  gateway: { disallowPromptTraining: true; only?: string[] }
  openai?: { reasoningEffort: 'low' }
} {
  const only = onlyProvidersForModel(model)
  const gateway = {
    disallowPromptTraining: true as const,
    ...(only.length > 0 ? { only } : {}),
  }
  if (model.startsWith('openai/')) {
    return {
      openai: {
        reasoningEffort: 'low' as const,
      },
      gateway,
    }
  }
  return { gateway }
}

export type InterpretAttemptPlan = {
  model: string
  only: string[]
  systemKind: 'primary' | 'retry'
}

export function interpretAttemptPlan(
  primaryModel = MODEL,
  fallbackModel = FALLBACK_INTERPRET_MODEL,
  lastResortModel = LAST_RESORT_INTERPRET_MODEL,
): InterpretAttemptPlan[] {
  const attempts: InterpretAttemptPlan[] = [
    { model: primaryModel, only: onlyProvidersForModel(primaryModel), systemKind: 'primary' },
  ]
  for (const model of [fallbackModel, lastResortModel]) {
    if (!model || attempts.some((attempt) => attempt.model === model)) continue
    attempts.push({ model, only: onlyProvidersForModel(model), systemKind: 'retry' })
  }
  return attempts
}

type InterpretGenerateText = typeof generateText
let interpretGenerateText: InterpretGenerateText = generateText

export function setInterpretGenerateTextForTests(fn: InterpretGenerateText | null): void {
  interpretGenerateText = fn ?? generateText
}

export const IMAGE_PROVIDER_OPTIONS = {
  ...GATEWAY_PROVIDER_OPTIONS,
}

async function generateStructuredOutput<T>(options: {
  schema: z.ZodType<T>
  system: string
  retrySystem: string
  prompt: string
  maxOutputTokens: number
  clip: (value: T) => T
}): Promise<T> {
  let lastError: unknown
  const attempts = interpretAttemptPlan()

  for (let index = 0; index < attempts.length; index++) {
    const attempt = attempts[index]
    const attemptNumber = index + 1
    try {
      const result = await interpretGenerateText({
        model: attempt.model,
        output: Output.object({ schema: options.schema }),
        system: attempt.systemKind === 'primary' ? options.system : options.retrySystem,
        prompt: options.prompt,
        maxOutputTokens: options.maxOutputTokens,
        reasoning: 'low',
        providerOptions: interpretProviderOptions(attempt.model),
      })
      const provider = providerFromMetadata(result.providerMetadata) || attempt.only[0] || ''
      const finishReason = result.finishReason || ''
      const output = result.output
      if (!output || isModelRefusalText(result.text) || finishReason === 'content-filter') {
        throw Object.assign(new Error('Empty structured mapping output'), { finishReason })
      }
      logInterpretAttempt({
        attempt: attemptNumber,
        model: attempt.model,
        provider,
        finishReason,
        ok: true,
      })
      return options.clip(output)
    } catch (error) {
      lastError = error
      const provider =
        providerFromMetadata(
          error && typeof error === 'object' && 'providerMetadata' in error
            ? error.providerMetadata
            : undefined,
        ) ||
        attempt.only[0] ||
        ''
      logInterpretAttempt({
        attempt: attemptNumber,
        model: attempt.model,
        provider,
        finishReason: finishReasonFromError(error),
        ok: false,
      })
      logAiError(`interpret attempt ${attemptNumber} ${attempt.model}`, error)
      const canRetry =
        index < attempts.length - 1 &&
        (isRetryableStructuredError(error) || isModelRefusalText(aiErrorText(error)))
      if (canRetry) continue
      throw error
    }
  }

  throw lastError
}

export async function interpretFree(dream: string): Promise<FreeResult> {
  const output = await generateStructuredOutput({
    schema: freeSchema,
    maxOutputTokens: FREE_MAX_OUTPUT_TOKENS,
    clip: clipFreeOutput,
    system: `${SCHOLARLY_SHARED_RULES}
Return a short free mapping: a brief title for the dream, and 3 to 6 key symbols.
Each symbol has a name and a short possible meaning of a few words, like "Life or personal sphere".
Frame each meaning tentatively. Do not include an overview section.`,
    retrySystem: `${GENTLE_RETRY_RULES}
Return a short free mapping: a brief title for the dream, and 3 to 6 key symbols.
Each symbol has a name and a short possible meaning of a few words, like "Life or personal sphere".
Frame each meaning tentatively. Do not include an overview section.`,
    prompt: wrapDreamForStudy(dream),
  })
  return canonicalizeDreamResult({ tier: 'free' as const, ...output })
}

export async function interpretSeeker(dream: string): Promise<SeekerResult> {
  const output = await generateStructuredOutput({
    schema: seekerSchema,
    maxOutputTokens: SEEKER_MAX_OUTPUT_TOKENS,
    clip: clipSeekerOutput,
    system: `${SCHOLARLY_SHARED_RULES}
${storyFormatRules()}
Return a Seeker mapping:
- title: a short name for the dream
- storyParagraphs: 3 to 5 short paragraphs telling the story of the dream
- storyHighlights: key English symbol words from the story, each with only the matching Hebrew or Greek original-script word
- highlightWords: 1 to 12 symbol words as they appear in the dream text
- symbols: 3 to 6 cards, each with Hebrew or Greek word, transliteration, Strong's number, possible meaning, and short tentative possibilities.
- similarDreams: 1 to 3 biblical dreams or passages with shared imagery, each with a real reference, a short KJV quote, and a tentative connection.
- prayer: a short gentle prayer prompt for reflection, with no commands or advice.`,
    retrySystem: `${GENTLE_RETRY_RULES}
${storyFormatRules()}
Return a Seeker mapping:
- title: a short name for the dream
- storyParagraphs: 3 to 5 short paragraphs telling the story of the dream
- storyHighlights: key English symbol words from the story, each with only the matching Hebrew or Greek original-script word
- highlightWords: 1 to 12 symbol words as they appear in the dream text
- symbols: 3 to 6 cards, each with Hebrew or Greek word, transliteration, Strong's number, possible meaning, and short tentative possibilities.
- similarDreams: 1 to 3 biblical dreams or passages with shared imagery, each with a real reference, a short KJV quote, and a tentative connection.
- prayer: a short gentle prayer prompt for reflection, with no commands or advice.`,
    prompt: wrapDreamForStudy(dream),
  })
  const storyParagraphs = clipStoryParagraphs(output.storyParagraphs)
  return canonicalizeDreamResult(
    await verifySeekerMapping({
      tier: 'seeker',
      title: output.title,
      overview: joinStoryParagraphs(storyParagraphs),
      storyParagraphs,
      storyHighlights: output.storyHighlights,
      highlightWords: output.highlightWords,
      symbols: output.symbols,
      similarDreams: output.similarDreams,
      prayer: output.prayer,
    }),
  )
}

export async function interpretDisciple(
  dream: string,
  tier: 'disciple' | 'one-time',
): Promise<DiscipleResult> {
  const output = await generateStructuredOutput({
    schema: discipleSchema,
    maxOutputTokens: DISCIPLE_MAX_OUTPUT_TOKENS,
    clip: clipDiscipleOutput,
    system: `${SCHOLARLY_SHARED_RULES}
${storyFormatRules()}
Return a Disciple mapping:
- title: a short name for the dream
- scriptureAnchor: one real verse reference such as Proverbs 25:2
- storyParagraphs: 3 to 5 short paragraphs telling the story of the dream. Hedge every symbolic meaning. Do not include advice, action steps, instructions, or meta-instructions such as "Emphasize this".
- storyHighlights: key English symbol words from the story, each with only the matching Hebrew or Greek original-script word
- highlightWords: 1 to 12 symbol words as they appear in the dream text
- symbols: 3 to 6 original-language cards, each with word, transliteration, Strong's number, possible meaning, and 2 or 3 related scriptures with short accurate quotes.
- similarDreams: 1 to 3 biblical dreams or passages with shared imagery, each with a real reference, a short KJV quote, and a tentative connection.
- prayer: a short gentle prayer prompt for reflection, with no commands or advice.`,
    retrySystem: `${GENTLE_RETRY_RULES}
${storyFormatRules()}
Return a Disciple mapping:
- title: a short name for the dream
- scriptureAnchor: one real verse reference such as Proverbs 25:2
- storyParagraphs: 3 to 5 short paragraphs telling the story of the dream. Hedge every symbolic meaning. Do not include advice, action steps, instructions, or meta-instructions such as "Emphasize this".
- storyHighlights: key English symbol words from the story, each with only the matching Hebrew or Greek original-script word
- highlightWords: 1 to 12 symbol words as they appear in the dream text
- symbols: 3 to 6 original-language cards, each with word, transliteration, Strong's number, possible meaning, and 2 or 3 related scriptures with short accurate quotes.
- similarDreams: 1 to 3 biblical dreams or passages with shared imagery, each with a real reference, a short KJV quote, and a tentative connection.
- prayer: a short gentle prayer prompt for reflection, with no commands or advice.`,
    prompt: wrapDreamForStudy(dream),
  })
  const storyParagraphs = clipStoryParagraphs(output.storyParagraphs)
  return canonicalizeDreamResult(
    await verifyDiscipleMapping({
      tier,
      title: output.title,
      scriptureAnchor: output.scriptureAnchor,
      interpretation: joinStoryParagraphs(storyParagraphs),
      storyParagraphs,
      storyHighlights: output.storyHighlights,
      highlightWords: output.highlightWords,
      symbols: output.symbols,
      similarDreams: output.similarDreams,
      prayer: output.prayer,
    }),
  )
}

export async function createDreamImage(dream: string): Promise<string> {
  const { image } = await generateImage({
    model: IMAGE_MODEL,
    prompt: `A realistic, photographic, cinematic, reverent image of this dream, no text, no letters: ${dream.slice(0, 800)}`,
    aspectRatio: '1:1',
    providerOptions: IMAGE_PROVIDER_OPTIONS,
  })
  const base64 = image.base64
  const mediaType = image.mediaType || 'image/png'
  return `data:${mediaType};base64,${base64}`
}
