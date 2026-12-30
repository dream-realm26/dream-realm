import { hasAuthSecret } from '@/lib/auth'
import { resetPasswordWithToken } from '@/lib/password-reset'

export async function POST(req: Request) {
  if (!hasAuthSecret()) {
    return Response.json({ error: 'Sign-in is not set up yet.' }, { status: 503 })
  }

  let body: { token?: string; password?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const result = await resetPasswordWithToken({
    token: body.token ?? '',
    password: body.password ?? '',
  })
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status })
  }
  return Response.json({ ok: true })
}
