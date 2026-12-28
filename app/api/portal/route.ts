import { getCurrentUser } from '@/lib/session'
import { appUrl, getStripe, hasStripe, PAYMENTS_UNSET_MESSAGE } from '@/lib/stripe'

export async function POST() {
  if (!hasStripe()) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }
  const stripe = getStripe()
  const user = await getCurrentUser()
  if (!stripe || !user?.stripeCustomerId) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }
  const portal = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${appUrl()}/account`,
  })
  return Response.json({ url: portal.url })
}
