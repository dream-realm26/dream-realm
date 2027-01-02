import { createId } from './ids'
import { AI_PRICE_MODEL, estimateImageCostUsd, estimateMappingCostUsd } from './ai-prices'
import { getSql, hasDatabase } from './store'

export async function recordSiteError(kind: string, message: string): Promise<void> {
  const text = message.replace(/\s+/g, ' ').trim().slice(0, 300)
  if (!text) return
  if (!hasDatabase()) return
  try {
    const db = await getSql()
    if (!db) return
    await db`
      INSERT INTO site_errors (id, created_at, kind, message)
      VALUES (${createId('err_')}, NOW(), ${kind}, ${text})
    `
  } catch {
    // Monitoring must not break the request that failed.
  }
}

export async function recordAiCall(input: {
  kind: 'mapping' | 'dream-image'
  success: boolean
  inputTokens?: number | null
  outputTokens?: number | null
}): Promise<void> {
  if (!hasDatabase()) return
  try {
    const db = await getSql()
    if (!db) return
    const estimated =
      input.kind === 'dream-image'
        ? estimateImageCostUsd()
        : estimateMappingCostUsd(input.inputTokens, input.outputTokens)
    await db`
      INSERT INTO ai_call_log (id, created_at, kind, model, success, input_tokens, output_tokens, estimated_usd)
      VALUES (
        ${createId('aic_')}, NOW(), ${input.kind}, ${input.kind === 'dream-image' ? 'dream-image' : AI_PRICE_MODEL},
        ${input.success}, ${input.inputTokens ?? null}, ${input.outputTokens ?? null}, ${estimated}
      )
    `
  } catch {
    // Monitoring must not break mapping or image creation.
  }
}

export async function recordBillingEvent(kind: string, detail?: string): Promise<void> {
  if (!hasDatabase()) return
  try {
    const db = await getSql()
    if (!db) return
    await db`
      INSERT INTO billing_events (id, created_at, kind, detail)
      VALUES (${createId('bil_')}, NOW(), ${kind}, ${detail ?? null})
    `
  } catch {
    // Monitoring must not break webhook handling.
  }
}
