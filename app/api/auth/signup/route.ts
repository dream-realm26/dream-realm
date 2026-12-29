import bcrypt from 'bcryptjs'
import { createUser } from '@/lib/store'
import { hasAuthSecret } from '@/lib/auth'

export async function POST(req: Request) {
  if (!hasAuthSecret()) {
    return Response.json({ error: 'Sign-in is not set up yet.' }, { status: 503 })
  }

  let body: { email?: string; password?: string; name?: string; marketingOptIn?: boolean }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const email = body.email?.trim().toLowerCase() ?? ''
  const password = body.password ?? ''
  const name = body.name?.trim() ?? ''
  if (!email || !password || password.length < 8) {
    return Response.json({ error: 'Please enter an email and a password of at least 8 characters.' }, { status: 400 })
  }

  try {
    await createUser({
      email,
      name,
      passwordHash: await bcrypt.hash(password, 10),
      marketingOptIn: body.marketingOptIn === true,
    })
    return Response.json({ ok: true })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Could not create the account.' },
      { status: 400 },
    )
  }
}
