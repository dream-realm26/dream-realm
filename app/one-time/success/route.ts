import { NextResponse } from 'next/server'
import { createId } from '@/lib/ids'
import { getOneTimePassBySession, saveOneTimePass } from '@/lib/store'
import { getStripe } from '@/lib/stripe'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const sessionId = url.searchParams.get('session_id')
  const stripe = getStripe()
  if (!sessionId || !stripe) {
    return NextResponse.redirect(new URL('/one-time', url.origin))
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId)
  if (session.payment_status !== 'paid') {
    return NextResponse.redirect(new URL('/one-time', url.origin))
  }

  const existing = await getOneTimePassBySession(sessionId)
  if (!existing) {
    await saveOneTimePass({
      id: createId('otp_'),
      stripeSessionId: sessionId,
      used: false,
      createdAt: new Date().toISOString(),
    })
  }

  const response = NextResponse.redirect(new URL('/one-time', url.origin))
  response.cookies.set('dream_realm_onetime', sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  })
  return response
}
