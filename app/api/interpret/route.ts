import { cookies } from 'next/headers'
import { interpretDisciple, interpretFree, interpretSeeker, logAiError, publicAiError } from '@/lib/ai'
import {
  aiMockEnabled,
  mockInterpretDisciple,
  mockInterpretFree,
  mockInterpretSeeker,
} from '@/lib/ai-mock'
import { parseStoredDay } from '@/lib/dates'
import { publicFreeInterpretPayload } from '@/lib/free-result-privacy'
import { createId } from '@/lib/ids'
import {
  dailyFreeLimitMessage,
  dreamTooLongMessage,
  emptyDreamMessage,
  getAiLimits,
  inFlightMessage,
  monthlyInterpretLimitMessage,
  oneTimeUsedMessage,
  rateLimitMessage,
  utcDayKey,
  utcMinuteKey,
  utcMonthKey,
} from '@/lib/limits'
import { clientIp, hashSubject, idempotencyKey, readJsonBody } from '@/lib/request'
import { getCurrentUser } from '@/lib/session'
import { ensureSynonymMapLoaded } from '@/lib/synonym-map'
import { recordExtractedSymbolWords } from '@/lib/symbol-review'
import {
  claimOneTimePass,
  countDreamsThisMonth,
  getOneTimePassBySession,
  releaseOneTimePass,
  saveDream,
} from '@/lib/store'
import type { DiscipleResult, FreeResult } from '@/lib/types'
import {
  acquireInflight,
  ensureUsageFloor,
  readIdempotentResponse,
  refundUsage,
  releaseInflight,
  reserveUsage,
  writeIdempotentResponse,
} from '@/lib/usage'

export const maxDuration = 300

type InterpretBody = { dream?: unknown; tier?: unknown; dreamDate?: unknown }
type CachedInterpret = { result?: FreeResult | DiscipleResult; redirect?: string; dreamDate?: string }

function jsonError(error: string, status: number, extra?: Record<string, unknown>) {
  return Response.json({ error, ...extra }, { status })
}

export async function POST(req: Request) {
  await ensureSynonymMapLoaded()
  const parsed = await readJsonBody<InterpretBody>(req)
  if (!parsed.ok) return parsed.response

  const limits = getAiLimits()
  const dream = typeof parsed.body.dream === 'string' ? parsed.body.dream.trim() : ''
  const tier = parsed.body.tier
  if (!dream) return jsonError(emptyDreamMessage(), 400)
  if (dream.length > limits.dreamTextMax) return jsonError(dreamTooLongMessage(limits.dreamTextMax), 400)
  const parsedDate = parseStoredDay(parsed.body.dreamDate, { label: 'dream date' })
  if (!parsedDate.ok) return jsonError(parsedDate.error, 400)
  const dreamDate = parsedDate.date

  const ip = clientIp(req)
  const ipKey = `ip:${hashSubject(ip)}`

  try {
    if (tier === 'free') {
      return await handleMeteredInterpret({
        dream,
        subjectKey: ipKey,
        rateKind: 'interpret',
        dreamDate,
        rateLimit: limits.rateInterpretPerMinute,
        usageKind: 'interpret_free',
        usagePeriod: utcDayKey(),
        usageLimit: limits.interpretFreeDaily,
        limitMessage: dailyFreeLimitMessage(limits.interpretFreeDaily),
        run: async () => {
          const result = aiMockEnabled() ? await mockInterpretFree(dream) : await interpretFree(dream)
          await recordExtractedSymbolWords((result.symbols ?? []).map((symbol) => symbol.name))
          return { result, dreamDate }
        },
        toPublic: publicFreeInterpretPayload,
      })
    }

    if (tier === 'seeker' || tier === 'disciple') {
      const user = await getCurrentUser()
      if (!user) return jsonError('Please sign in first.', 401)
      if (tier === 'seeker' && user.effectivePlan !== 'seeker' && user.effectivePlan !== 'disciple') {
        return jsonError('A Seeker subscription is required.', 403)
      }
      if (tier === 'disciple' && user.effectivePlan !== 'disciple') {
        return jsonError('A Disciple subscription is required.', 403)
      }

      const monthlyLimit = tier === 'seeker' ? limits.interpretSeekerMonthly : limits.interpretDiscipleMonthly
      const planLabel = tier === 'seeker' ? 'Seeker' : 'Disciple'
      const period = utcMonthKey()
      const subjectKey = `user:${user.id}`
      await ensureUsageFloor(subjectKey, `interpret_${tier}`, period, await countDreamsThisMonth(user.id, tier))

      return await handleMeteredInterpret({
        dream,
        dreamDate,
        subjectKey,
        rateKind: 'interpret',
        rateLimit: limits.rateInterpretPerMinute,
        usageKind: `interpret_${tier}`,
        usagePeriod: period,
        usageLimit: monthlyLimit,
        limitMessage: monthlyInterpretLimitMessage(planLabel, monthlyLimit),
        run: async () => {
          const result =
            tier === 'seeker'
              ? aiMockEnabled()
                ? await mockInterpretSeeker()
                : await interpretSeeker(dream)
              : aiMockEnabled()
                ? await mockInterpretDisciple('disciple')
                : await interpretDisciple(dream, 'disciple')
          await recordExtractedSymbolWords((result.symbols ?? []).map((symbol) => symbol.name))
          const record = await saveDream({
            id: createId('drm_'),
            userId: user.id,
            title: result.title,
            dreamText: dream,
            tier,
            result,
            dreamDate,
            unfoldNote: '',
            createdAt: new Date().toISOString(),
          })
          return { redirect: `/dream-mapping/${record.id}` }
        },
      })
    }

    if (tier === 'one-time') {
      const sessionId = (await cookies()).get('dream_realm_onetime')?.value
      if (!sessionId) return jsonError('Please complete the $20 payment first.', 402)
      const pass = await getOneTimePassBySession(sessionId)
      if (!pass) return jsonError('Please complete the $20 payment first.', 402)
      if (pass.used) {
        const cached = await readIdempotentResponse<CachedInterpret>(idempotencyKey(['one-time', sessionId, dream]))
        if (cached?.result) return Response.json(cached)
        return jsonError(oneTimeUsedMessage(), 402)
      }

      const rate = await reserveUsage(ipKey, 'rate_interpret', utcMinuteKey(), limits.rateInterpretPerMinute)
      if (!rate.ok) return jsonError(rateLimitMessage('mapping'), 429)

      const lockKey = `onetime:${sessionId}`
      const locked = await acquireInflight(lockKey)
      if (!locked) return jsonError(inFlightMessage(), 409)

      const claimed = await claimOneTimePass(sessionId)
      if (!claimed) {
        await releaseInflight(lockKey)
        return jsonError(oneTimeUsedMessage(), 402)
      }

      try {
        const cached = await readIdempotentResponse<CachedInterpret>(idempotencyKey(['one-time', sessionId, dream]))
        if (cached?.result) return Response.json(cached)

        const usage = await reserveUsage(`pass:${sessionId}`, 'interpret_onetime', 'once', limits.interpretOneTime)
        if (!usage.ok) {
          await releaseOneTimePass(sessionId)
          return jsonError(oneTimeUsedMessage(), 402)
        }

        const result = aiMockEnabled()
          ? await mockInterpretDisciple('one-time')
          : await interpretDisciple(dream, 'one-time')
        await recordExtractedSymbolWords((result.symbols ?? []).map((symbol) => symbol.name))
        const payload = { result, dreamDate }
        await writeIdempotentResponse(idempotencyKey(['one-time', sessionId, dream]), payload)
        const { recordAiCall } = await import('@/lib/monitor-log')
        await recordAiCall({ kind: 'mapping', success: true })
        return Response.json(payload)
      } catch (error) {
        await refundUsage(`pass:${sessionId}`, 'interpret_onetime', 'once')
        await releaseOneTimePass(sessionId)
        const { recordAiCall } = await import('@/lib/monitor-log')
        await recordAiCall({ kind: 'mapping', success: false })
        throw error
      } finally {
        await releaseInflight(lockKey)
      }
    }

    return jsonError('Unknown mapping type.', 400)
  } catch (error) {
    logAiError('interpret', error)
    return jsonError(publicAiError(error), 503)
  }
}

async function handleMeteredInterpret(input: {
  dream: string
  dreamDate: string
  subjectKey: string
  rateKind: string
  rateLimit: number
  usageKind: string
  usagePeriod: string
  usageLimit: number
  limitMessage: string
  run: () => Promise<CachedInterpret>
  toPublic?: (payload: CachedInterpret) => CachedInterpret
}): Promise<Response> {
  const toPublic = input.toPublic ?? ((payload: CachedInterpret) => payload)
  const rate = await reserveUsage(input.subjectKey, `rate_${input.rateKind}`, utcMinuteKey(), input.rateLimit)
  if (!rate.ok) return jsonError(rateLimitMessage('mapping'), 429)

  const idemKey = idempotencyKey([input.subjectKey, input.usageKind, input.dream, input.dreamDate])
  const cached = await readIdempotentResponse<CachedInterpret>(idemKey)
  if (cached) return Response.json(toPublic(cached))

  const lockKey = `interpret:${idemKey}`
  const locked = await acquireInflight(lockKey)
  if (!locked) return jsonError(inFlightMessage(), 409)

  try {
    const again = await readIdempotentResponse<CachedInterpret>(idemKey)
    if (again) return Response.json(toPublic(again))

    const usage = await reserveUsage(input.subjectKey, input.usageKind, input.usagePeriod, input.usageLimit)
    if (!usage.ok) return jsonError(input.limitMessage, 429, { remaining: 0 })

    try {
      const payload = await input.run()
      await writeIdempotentResponse(idemKey, payload)
      const { recordAiCall } = await import('@/lib/monitor-log')
      await recordAiCall({ kind: 'mapping', success: true })
      return Response.json(toPublic(payload))
    } catch (error) {
      await refundUsage(input.subjectKey, input.usageKind, input.usagePeriod)
      const { recordAiCall } = await import('@/lib/monitor-log')
      await recordAiCall({ kind: 'mapping', success: false })
      throw error
    }
  } finally {
    await releaseInflight(lockKey)
  }
}
