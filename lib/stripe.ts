import Stripe from 'stripe'

export const PAYMENTS_UNSET_MESSAGE = 'Payments are not set up yet.'

export type PaidKind = 'seeker' | 'disciple' | 'one-time'

export function stripePriceId(kind: PaidKind): string | undefined {
  if (kind === 'seeker') return process.env.STRIPE_PRICE_SEEKER
  if (kind === 'disciple') return process.env.STRIPE_PRICE_DISCIPLE
  return process.env.STRIPE_PRICE_ONETIME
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

export function planFromPriceId(priceId: string | undefined): 'seeker' | 'disciple' | null {
  if (!priceId) return null
  if (priceId === process.env.STRIPE_PRICE_SEEKER) return 'seeker'
  if (priceId === process.env.STRIPE_PRICE_DISCIPLE) return 'disciple'
  return null
}

export function appUrl(): string {
  return (
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
  )
}
