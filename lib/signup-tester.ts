import { createId } from './ids'
import { inspectTesterCode, redeemTesterCode } from './store'
import { normalizeTesterCode } from './tester'
import { recordFailedTesterCodeAttempt, testerCodeRateLimited, TESTER_CODE_RATE_LIMIT_MESSAGE } from './tester-rate-limit'

const CODE_PATTERN = /^DREAM-[A-Z0-9]{4}-[A-Z0-9]{4}$/

export async function validateSignupTesterCode(
  raw: string | undefined,
  ip: string,
): Promise<{ ok: true; code: string | null } | { ok: false; error: string; status: number }> {
  const trimmed = raw?.trim() ?? ''
  if (!trimmed) return { ok: true, code: null }

  if (await testerCodeRateLimited(ip)) {
    return { ok: false, error: TESTER_CODE_RATE_LIMIT_MESSAGE, status: 429 }
  }

  const code = normalizeTesterCode(trimmed)
  if (!CODE_PATTERN.test(code)) {
    await recordFailedTesterCodeAttempt(ip)
    return { ok: false, error: 'Please enter a tester code.', status: 400 }
  }

  const inspected = await inspectTesterCode(code)
  if (!inspected.ok) {
    await recordFailedTesterCodeAttempt(ip)
    return { ok: false, error: inspected.error, status: 400 }
  }
  return { ok: true, code }
}

export async function redeemSignupTesterCode(input: {
  userId: string
  email: string
  code: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const result = await redeemTesterCode({
    userId: input.userId,
    email: input.email,
    code: input.code,
    redemptionId: createId('trd_'),
  })
  if (!result.ok) return result
  return { ok: true }
}
