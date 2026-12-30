import Stripe from 'stripe'

export const PAYMENTS_UNSET_MESSAGE = 'Payments are not set up yet.'
export const CHECKOUT_FAILED_MESSAGE = 'Checkout could not be started just now. Please try again in a moment.'
export const PORTAL_FAILED_MESSAGE = 'The billing portal could not be opened just now. Please try again in a moment.'
export const PORTAL_NO_CUSTOMER_MESSAGE = 'No billing account is on file yet. Choose a plan to subscribe.'

export type PaidKind = 'seeker' | 'disciple' | 'one-time'
export type BillingInterval = 'month' | 'year'
export type PaidPlan = 'seeker' | 'disciple'

export const YEARLY_UNIT_AMOUNT: Record<PaidPlan, number> = {
  seeker: 16000,
  disciple: 29000,
}

export function stripePriceId(kind: PaidKind, interval: BillingInterval = 'month'): string | undefined {
  if (kind === 'one-time') return process.env.STRIPE_PRICE_ONETIME
  if (kind === 'seeker') {
    return interval === 'year' ? process.env.STRIPE_PRICE_SEEKER_YEARLY : process.env.STRIPE_PRICE_SEEKER
  }
  return interval === 'year' ? process.env.STRIPE_PRICE_DISCIPLE_YEARLY : process.env.STRIPE_PRICE_DISCIPLE
}

export function hasStripe(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
      process.env.STRIPE_PRICE_SEEKER &&
      process.env.STRIPE_PRICE_DISCIPLE &&
      process.env.STRIPE_PRICE_ONETIME,
  )
}

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  return new Stripe(key)
}

export function parseBillingInterval(value: unknown): BillingInterval {
  return value === 'year' ? 'year' : 'month'
}

export function planFromPriceId(priceId: string | undefined): PaidPlan | null {
  if (!priceId) return null
  if (priceId === process.env.STRIPE_PRICE_SEEKER || priceId === process.env.STRIPE_PRICE_SEEKER_YEARLY) {
    return 'seeker'
  }
  if (priceId === process.env.STRIPE_PRICE_DISCIPLE || priceId === process.env.STRIPE_PRICE_DISCIPLE_YEARLY) {
    return 'disciple'
  }
  return null
}

export function planFromMetadata(plan: string | undefined | null): PaidPlan | null {
  if (plan === 'seeker' || plan === 'disciple') return plan
  return null
}

export function resolvePaidPlan(metadataPlan: string | undefined | null, priceId: string | undefined): PaidPlan | null {
  return planFromMetadata(metadataPlan) ?? planFromPriceId(priceId)
}

function productIdFromPrice(price: Stripe.Price): string | null {
  if (typeof price.product === 'string') return price.product
  if (price.product && !price.product.deleted) return price.product.id
  return null
}

export async function subscriptionLineItem(
  stripe: Stripe,
  kind: PaidPlan,
  interval: BillingInterval,
): Promise<Stripe.Checkout.SessionCreateParams.LineItem> {
  if (interval === 'year') {
    const yearlyPriceId = stripePriceId(kind, 'year')
    if (yearlyPriceId) return { quantity: 1, price: yearlyPriceId }

    const monthlyPriceId = stripePriceId(kind, 'month')
    if (!monthlyPriceId) {
      throw new Error(PAYMENTS_UNSET_MESSAGE)
    }
    const monthlyPrice = await stripe.prices.retrieve(monthlyPriceId)
    const product = productIdFromPrice(monthlyPrice)
    if (!product) {
      throw new Error(PAYMENTS_UNSET_MESSAGE)
    }
    return {
      quantity: 1,
      price_data: {
        currency: 'usd',
        product,
        unit_amount: YEARLY_UNIT_AMOUNT[kind],
        recurring: { interval: 'year' },
      },
    }
  }

  const monthlyPriceId = stripePriceId(kind, 'month')
  if (!monthlyPriceId) {
    throw new Error(PAYMENTS_UNSET_MESSAGE)
  }
  return { quantity: 1, price: monthlyPriceId }
}

export function appUrl(): string {
  return (
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
  )
}
