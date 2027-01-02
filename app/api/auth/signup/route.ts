import bcrypt from 'bcryptjs'
import { claimDreamImageCreditsForEmail, createUser, findUserByEmail } from '@/lib/store'
import { hasAuthSecret } from '@/lib/auth'
import { clientIp } from '@/lib/request'
import { redeemSignupTesterCode, validateSignupTesterCode } from '@/lib/signup-tester'

export async function POST(req: Request) {
  if (!hasAuthSecret()) {
    return Response.json({ error: 'Sign-in is not set up yet.' }, { status: 503 })
  }

  let body: { email?: string; password?: string; name?: string; marketingOptIn?: boolean; testerCode?: string }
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

  const tester = await validateSignupTesterCode(body.testerCode, clientIp(req))
  if (!tester.ok) {
    return Response.json({ error: tester.error }, { status: tester.status })
  }

  try {
    const user = await createUser({
      email,
      name,
      passwordHash: await bcrypt.hash(password, 10),
      marketingOptIn: body.marketingOptIn === true,
    })
    await claimDreamImageCreditsForEmail(user.id, user.email)
    if (tester.code) {
      const redeemed = await redeemSignupTesterCode({
        userId: user.id,
        email: user.email,
        code: tester.code,
      })
      if (!redeemed.ok) {
        return Response.json({ error: redeemed.error, accountCreated: true }, { status: 400 })
      }
      return Response.json({ ok: true, testerRedeemed: true })
    }
    return Response.json({ ok: true })
  } catch (error) {
    const existing = await findUserByEmail(email)
    return Response.json(
      {
        error: existing
          ? 'An account with that email already exists.'
          : error instanceof Error
            ? error.message
            : 'Could not create the account.',
      },
      { status: 400 },
    )
  }
}
