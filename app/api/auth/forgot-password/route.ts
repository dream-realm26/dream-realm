import { hasAuthSecret } from '@/lib/auth'
import { passwordResetAvailable, requestPasswordReset, RESET_UNAVAILABLE_MESSAGE } from '@/lib/password-reset'
import { clientIp } from '@/lib/request'

export async function POST(req: Request) {
  if (!hasAuthSecret()) {
    return Response.json({ error: 'Sign-in is not set up yet.' }, { status: 503 })
  }
  if (!passwordResetAvailable()) {
    return Response.json({ error: RESET_UNAVAILABLE_MESSAGE }, { status: 503 })
  }

  let body: { email?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const result = await requestPasswordReset({
    email: body.email ?? '',
    ip: clientIp(req),
  })
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status })
  }
  return Response.json({ ok: true, message: result.message })
}
