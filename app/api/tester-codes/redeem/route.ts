import { createId } from '@/lib/ids'
import { clientIp } from '@/lib/request'
import { getCurrentUser } from '@/lib/session'
import { redeemTesterCode } from '@/lib/store'
import { normalizeTesterCode } from '@/lib/tester'
import {
  recordFailedTesterCodeAttempt,
  testerCodeRateLimited,
  TESTER_CODE_RATE_LIMIT_MESSAGE,
} from '@/lib/tester-rate-limit'

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })

  let body: { code?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const ip = clientIp(req)
  if (await testerCodeRateLimited(ip)) {
    return Response.json({ error: TESTER_CODE_RATE_LIMIT_MESSAGE }, { status: 429 })
  }

  const code = typeof body.code === 'string' ? normalizeTesterCode(body.code) : ''
  if (!/^DREAM-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) {
    await recordFailedTesterCodeAttempt(ip)
    return Response.json({ error: 'Please enter a tester code.' }, { status: 400 })
  }

  const result = await redeemTesterCode({
    userId: user.id,
    email: user.email,
    code,
    redemptionId: createId('trd_'),
  })
  if (!result.ok) {
    await recordFailedTesterCodeAttempt(ip)
    return Response.json({ error: result.error }, { status: 400 })
  }
  return Response.json({ ok: true, expiresAt: result.expiresAt })
}
