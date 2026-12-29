import { headers } from 'next/headers'
import { createId } from '@/lib/ids'
import { findUserByStripeCustomer, saveOneTimePass, updateUser } from '@/lib/store'
import { getStripe, resolvePaidPlan } from '@/lib/stripe'

export async function POST(req: Request) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !secret) {
    return Response.json({ error: 'Payments are not set up yet.' }, { status: 503 })
  }

  const body = await req.text()
  const signature = headers().get('stripe-signature')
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
      await saveOneTimePass({
        id: createId('otp_'),
        stripeSessionId: session.id,
        used: false,
        createdAt: new Date().toISOString(),
      })
    }
    if (session.mode === 'subscription') {
      const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id
      let userId = session.metadata?.userId
      let plan = resolvePaidPlan(session.metadata?.plan, undefined)

      if (subscriptionId && (!userId || !plan)) {
        try {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          userId = userId || subscription.metadata?.userId
          const price = subscription.items.data[0]?.price
          const priceId = typeof price === 'string' ? price : price?.id
          plan = plan || resolvePaidPlan(subscription.metadata?.plan, priceId)
        } catch {
          // Keep checkout metadata if the subscription cannot be loaded.
        }
      }

      if (userId && plan) {
        await updateUser(userId, {
          plan,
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
        const priceId = typeof price === 'string' ? price : price?.id
        const plan = resolvePaidPlan(subscription.metadata?.plan, priceId)
        await updateUser(user.id, {
          plan: active && plan ? plan : 'none',
          stripeSubscriptionId: subscription.id,
        })
      }
    }
  }

  return Response.json({ received: true })
}
