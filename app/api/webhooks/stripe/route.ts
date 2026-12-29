import { headers } from 'next/headers'
import { createId } from '@/lib/ids'
import { findUserByStripeCustomer, saveOneTimePass, updateUser } from '@/lib/store'
import { getStripe, planFromPriceId } from '@/lib/stripe'
import type { Plan } from '@/lib/types'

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
      const userId = session.metadata?.userId
      const plan = session.metadata?.plan as Plan | undefined
      if (userId && (plan === 'seeker' || plan === 'disciple')) {
        await updateUser(userId, {
          plan,
          stripeCustomerId: typeof session.customer === 'string' ? session.customer : null,
          stripeSubscriptionId: typeof session.subscription === 'string' ? session.subscription : null,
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
        const planMeta = subscription.metadata?.plan
        const priceId = subscription.items.data[0]?.price?.id
        const planFromPrice = planFromPriceId(priceId)
        const plan =
          planMeta === 'seeker' || planMeta === 'disciple' ? planMeta : planFromPrice
        await updateUser(user.id, {
          plan: active && plan ? plan : 'none',
          stripeSubscriptionId: subscription.id,
        })
      }
    }
  }

  return Response.json({ received: true })
}
