import { getCurrentUser } from '@/lib/session'
import {
  appUrl,
  getStripe,
  hasStripe,
  PAYMENTS_UNSET_MESSAGE,
  planSwitchPortalConfigurationId,
  PORTAL_FAILED_MESSAGE,
  PORTAL_NO_CUSTOMER_MESSAGE,
} from '@/lib/stripe'

export async function POST() {
  if (!hasStripe()) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }
  const stripe = getStripe()
  const user = await getCurrentUser()
  if (!user) {
    return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  }
  if (!stripe) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }
  if (!user.stripeCustomerId) {
    return Response.json({ error: PORTAL_NO_CUSTOMER_MESSAGE }, { status: 400 })
  }
  try {
    const configuration = await planSwitchPortalConfigurationId(stripe)
    const portal = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      configuration,
      return_url: `${appUrl()}/account`,
    })
    if (!portal.url) {
      return Response.json({ error: PORTAL_FAILED_MESSAGE }, { status: 502 })
    }
    return Response.json({ url: portal.url })
  } catch (error) {
    console.error('[dream-realm] portal failed', error)
    return Response.json({ error: PORTAL_FAILED_MESSAGE }, { status: 502 })
  }
}
