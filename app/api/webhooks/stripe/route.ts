import { headers } from 'next/headers'
import { checkoutEmail, fulfillDreamImageCreditSession, fulfillOneTimeDreamImageAddon } from '@/lib/dream-image-fulfillment'
import { createId } from '@/lib/ids'
import { findUserByStripeCustomer, saveOneTimePass, updateUser } from '@/lib/store'
import { getStripe, resolvePaidPlan, resolveSubscriptionInterval, resolveSubscriptionPlan } from '@/lib/stripe'

export async function POST(req: Request) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !secret) {
    return Response.json({ error: 'Payments are not set up yet.' }, { status: 503 })
  }

  const body = await req.text()
  const signature = (await headers()).get('stripe-signature')
  if (!signature) return Response.json({ error: 'Missing signature.' }, { status: 400 })

  let event
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret)
  } catch {
    return Response.json({ error: 'Invalid signature.' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    if (session.mode === 'payment' && session.id) {
      if (session.metadata?.kind === 'dream-image-credits') {
        const userId = session.metadata.userId
        const packId = session.metadata.packId
        if (userId && packId && session.payment_status === 'paid') {
          await fulfillDreamImageCreditSession({ sessionId: session.id, userId, packId })
        }
      } else {
        await saveOneTimePass({
          id: createId('otp_'),
          stripeSessionId: session.id,
          used: false,
          dreamImageCredits: 0,
          dreamImageDreamHash: null,
          buyerEmail: null,
          createdAt: new Date().toISOString(),
        })
        if (session.metadata?.dreamImageCredits === '5' && session.payment_status === 'paid') {
          await fulfillOneTimeDreamImageAddon(session.id, checkoutEmail(session))
        }
      }
    }
    if (session.mode === 'subscription') {
      const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id
      let userId = session.metadata?.userId
      let plan = resolvePaidPlan(session.metadata?.plan, undefined)
      let interval: 'month' | 'year' | null =
        session.metadata?.interval === 'year' || session.metadata?.interval === 'month' ? session.metadata.interval : null

      if (subscriptionId) {
        try {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          userId = userId || subscription.metadata?.userId
          const price = subscription.items.data[0]?.price
          plan = (await resolveSubscriptionPlan(stripe, price, subscription.metadata?.plan || session.metadata?.plan)) || plan
          interval = (await resolveSubscriptionInterval(stripe, price, subscription.metadata?.interval || session.metadata?.interval)) || interval
        } catch {
          // Keep checkout metadata if the subscription cannot be loaded.
        }
      }

      if (userId && plan) {
        await updateUser(userId, {
          plan,
          billingInterval: interval,
          stripeCustomerId: typeof session.customer === 'string' ? session.customer : null,
          stripeSubscriptionId: subscriptionId || null,
        })
      }
    }
  }

  if (event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.updated') {
    const subscription = event.data.object
    const customerId = typeof subscription.customer === 'string' ? subscription.customer : null
    if (customerId) {
      const user = await findUserByStripeCustomer(customerId)
      if (user) {
        const active = subscription.status === 'active' || subscription.status === 'trialing'
        const price = subscription.items.data[0]?.price
        const plan = await resolveSubscriptionPlan(stripe, price, subscription.metadata?.plan)
        const interval = await resolveSubscriptionInterval(stripe, price, subscription.metadata?.interval)
        await updateUser(user.id, {
          plan: active && plan ? plan : 'none',
          billingInterval: active ? interval : null,
          stripeSubscriptionId: subscription.id,
        })
        if (!active) {
          const { recordBillingEvent } = await import('@/lib/monitor-log')
          await recordBillingEvent('cancellation', subscription.status)
        }
      }
    }
  }

  if (event.type === 'invoice.payment_failed') {
    const { recordBillingEvent, recordSiteError } = await import('@/lib/monitor-log')
    await recordBillingEvent('payment_failed', event.type)
    await recordSiteError('payment', 'Stripe invoice payment failed.')
  }

  return Response.json({ received: true })
}
