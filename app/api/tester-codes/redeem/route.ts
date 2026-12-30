import { createId } from '@/lib/ids'
import { getCurrentUser } from '@/lib/session'
import { redeemTesterCode } from '@/lib/store'
import { normalizeTesterCode } from '@/lib/tester'

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })

  let body: { code?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const code = typeof body.code === 'string' ? normalizeTesterCode(body.code) : ''
  if (!/^DREAM-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) {
    return Response.json({ error: 'Please enter a tester code.' }, { status: 400 })
  }

  const result = await redeemTesterCode({
    userId: user.id,
    email: user.email,
    code,
    redemptionId: createId('trd_'),
  })
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 })
  return Response.json({ ok: true, expiresAt: result.expiresAt })
}
