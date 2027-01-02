import {
  canBuyDreamImageCredits,
  DREAM_IMAGE_CREDITS_COMING_SOON,
  dreamImageCreditsOpen,
  dreamImagePack,
  ONE_TIME_DREAM_IMAGE_ADDON,
} from '@/lib/dream-image-credits'
import { getCurrentUser } from '@/lib/session'
import { updateUser } from '@/lib/store'
import {
  appUrl,
  CHECKOUT_FAILED_MESSAGE,
  getStripe,
  hasStripe,
  parseBillingInterval,
  PAYMENTS_UNSET_MESSAGE,
  stripePriceId,
  subscriptionLineItem,
} from '@/lib/stripe'

export async function POST(req: Request) {
  if (!hasStripe()) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }
  const stripe = getStripe()
  if (!stripe) {
    return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
  }

  let kind: string
  let intervalRaw: unknown
  let packId: unknown
  let addDreamImages: unknown
  try {
    ;({ kind, interval: intervalRaw, packId, addDreamImages } = await req.json())
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (kind !== 'seeker' && kind !== 'disciple' && kind !== 'one-time' && kind !== 'dream-image-credits') {
    return Response.json({ error: 'Unknown plan.' }, { status: 400 })
  }

  const origin = appUrl()

  try {
    if (kind === 'dream-image-credits') {
      if (!dreamImageCreditsOpen()) {
        return Response.json({ error: DREAM_IMAGE_CREDITS_COMING_SOON }, { status: 503 })
      }
      const pack = dreamImagePack(packId)
      if (!pack) return Response.json({ error: 'Choose a Dream Image credit pack.' }, { status: 400 })
      const user = await getCurrentUser()
      if (!user) return Response.json({ redirect: '/sign-in?next=/account' })
      if (!canBuyDreamImageCredits(user.effectivePlan)) {
        return Response.json({ error: 'Sign in to buy Dream Image credits.' }, { status: 403 })
      }
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: user.email,
        success_url: `${origin}/account?credits=success`,
        cancel_url: `${origin}/account`,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'usd',
              unit_amount: pack.amountCents,
              product_data: { name: `Dream Images: ${pack.label}` },
            },
          },
        ],
        metadata: { kind: 'dream-image-credits', userId: user.id, packId: pack.id },
      })
      if (!session.url) {
        return Response.json({ error: CHECKOUT_FAILED_MESSAGE }, { status: 502 })
      }
      return Response.json({ url: session.url })
    }

    if (kind === 'one-time') {
      const priceId = stripePriceId(kind)
      if (!priceId) {
        return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
      }
      const wantsImages = addDreamImages === true
      if (wantsImages && !dreamImageCreditsOpen()) {
        return Response.json({ error: DREAM_IMAGE_CREDITS_COMING_SOON }, { status: 503 })
      }
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        success_url: `${origin}/one-time/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/page2`,
        line_items: [
          { quantity: 1, price: priceId },
          ...(wantsImages
            ? [
                {
                  quantity: 1,
                  price_data: {
                    currency: 'usd' as const,
                    unit_amount: ONE_TIME_DREAM_IMAGE_ADDON.amountCents,
                    product_data: { name: ONE_TIME_DREAM_IMAGE_ADDON.label },
                  },
                },
              ]
            : []),
        ],
        metadata: {
          kind: 'one-time',
          dreamImageCredits: wantsImages ? String(ONE_TIME_DREAM_IMAGE_ADDON.credits) : '0',
        },
      })
      if (!session.url) {
        return Response.json({ error: CHECKOUT_FAILED_MESSAGE }, { status: 502 })
      }
      return Response.json({ url: session.url })
    }

    const interval = parseBillingInterval(intervalRaw)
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

    let lineItem
    try {
      lineItem = await subscriptionLineItem(stripe, kind, interval)
    } catch {
      return Response.json({ error: PAYMENTS_UNSET_MESSAGE }, { status: 503 })
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      success_url: `${origin}/${kind}?checkout=success`,
      cancel_url: `${origin}/page2`,
      line_items: [lineItem],
      metadata: { userId: user.id, plan: kind, interval },
      subscription_data: { metadata: { userId: user.id, plan: kind, interval } },
    })

    if (!session.url) {
      return Response.json({ error: CHECKOUT_FAILED_MESSAGE }, { status: 502 })
    }
    return Response.json({ url: session.url })
  } catch (error) {
    console.error('[dream-realm] checkout failed', error)
    return Response.json({ error: CHECKOUT_FAILED_MESSAGE }, { status: 502 })
  }
}
