import { getCurrentUser } from '@/lib/session'
import { updateUser } from '@/lib/store'
import { appUrl, getStripe, hasStripe, PAYMENTS_UNSET_MESSAGE, stripePriceId } from '@/lib/stripe'

export async function POST(req: Request) {
  if (!hasStripe()) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }
  const stripe = getStripe()
  if (!stripe) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }

  let kind: string
  try {
    ;({ kind } = await req.json())
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (kind !== 'seeker' && kind !== 'disciple' && kind !== 'one-time') {
    return Response.json({ error: 'Unknown plan.' }, { status: 400 })
  }

  const priceId = stripePriceId(kind)
  if (!priceId) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }

  const origin = appUrl()

  if (kind === 'one-time') {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      success_url: `${origin}/one-time/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/page2`,
      line_items: [{ quantity: 1, price: priceId }],
    })
    return Response.json({ url: session.url })
  }

  const user = await getCurrentUser()
  if (!user) {
    return Response.json({ redirect: `/sign-in?next=/page2` })
  }

  if ((kind === 'seeker' && (user.plan === 'seeker' || user.plan === 'disciple')) || (kind === 'disciple' && user.plan === 'disciple')) {
    return Response.json({ redirect: kind === 'seeker' ? '/seeker' : '/disciple' })
  }

  let customerId = user.stripeCustomerId
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, name: user.name || undefined })
    customerId = customer.id
    await updateUser(user.id, { stripeCustomerId: customerId })
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    success_url: `${origin}/${kind}?checkout=success`,
    cancel_url: `${origin}/page2`,
    line_items: [{ quantity: 1, price: priceId }],
    metadata: { userId: user.id, plan: kind },
    subscription_data: { metadata: { userId: user.id, plan: kind } },
  })

  return Response.json({ url: session.url })
}
