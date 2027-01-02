/** Per-call estimates used when token usage is not logged. Prices stay in this file. */
export const AI_PRICE_MODEL = 'gpt-5.4-nano'

export const AI_MODEL_PRICES = {
  'gpt-5.4-nano': {
    inputUsdPerMillion: 0.05,
    outputUsdPerMillion: 0.4,
    mappingEstimateUsd: 0.002,
  },
  image: {
    perImageUsd: 0.04,
  },
} as const

export const AI_CAP_WARN_RATIO = 0.8
export const AI_CAP_FULL_RATIO = 1
export const DEFAULT_AI_MONTHLY_CAP_USD = 20

export function estimateMappingCostUsd(inputTokens?: number | null, outputTokens?: number | null): number {
  const price = AI_MODEL_PRICES[AI_PRICE_MODEL]
  if (inputTokens != null || outputTokens != null) {
    return ((inputTokens ?? 0) * price.inputUsdPerMillion + (outputTokens ?? 0) * price.outputUsdPerMillion) / 1_000_000
  }
  return price.mappingEstimateUsd
}

export function estimateImageCostUsd(): number {
  return AI_MODEL_PRICES.image.perImageUsd
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`
}
