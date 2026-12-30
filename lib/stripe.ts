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

export function intervalFromPriceId(priceId: string | undefined): BillingInterval | null {
  if (!priceId) return null
  if (priceId === process.env.STRIPE_PRICE_SEEKER || priceId === process.env.STRIPE_PRICE_DISCIPLE) {
    return 'month'
  }
  if (priceId === process.env.STRIPE_PRICE_SEEKER_YEARLY || priceId === process.env.STRIPE_PRICE_DISCIPLE_YEARLY) {
    return 'year'
  }
  return null
}

/** Price ID is the source of truth. Metadata is used only when the price is unknown. */
export function resolvePaidPlan(metadataPlan: string | undefined | null, priceId: string | undefined): PaidPlan | null {
  return planFromPriceId(priceId) ?? planFromMetadata(metadataPlan)
}

export function resolveBillingInterval(
  metadataInterval: string | undefined | null,
  priceId: string | undefined,
): BillingInterval | null {
  return intervalFromPriceId(priceId) ?? (metadataInterval === 'year' || metadataInterval === 'month' ? metadataInterval : null)
}

const PORTAL_CONFIG_TAG = 'plan-switch-v1'

async function productIdForPlan(stripe: Stripe, kind: PaidPlan): Promise<string> {
  const monthlyPriceId = stripePriceId(kind, 'month')
  if (!monthlyPriceId) throw new Error(PAYMENTS_UNSET_MESSAGE)
  const monthlyPrice = await stripe.prices.retrieve(monthlyPriceId)
  const product = productIdFromPrice(monthlyPrice)
  if (!product) throw new Error(PAYMENTS_UNSET_MESSAGE)
  return product
}

async function yearlyPriceIdForPlan(stripe: Stripe, kind: PaidPlan, product: string): Promise<string> {
  const configured = stripePriceId(kind, 'year')
  if (configured) return configured
  const prices = await stripe.prices.list({ product, active: true, limit: 100 })
  const existing = prices.data.find(
    (price) =>
      price.recurring?.interval === 'year' &&
      price.currency === 'usd' &&
      price.unit_amount === YEARLY_UNIT_AMOUNT[kind],
  )
  if (existing) return existing.id
  const created = await stripe.prices.create({
    product,
    currency: 'usd',
    unit_amount: YEARLY_UNIT_AMOUNT[kind],
    recurring: { interval: 'year' },
  })
  return created.id
}

async function portalProducts(stripe: Stripe): Promise<Stripe.BillingPortal.ConfigurationCreateParams.Features.SubscriptionUpdate.Product[]> {
  const products = []
  for (const kind of ['seeker', 'disciple'] as const) {
    const monthly = stripePriceId(kind, 'month')
    if (!monthly) throw new Error(PAYMENTS_UNSET_MESSAGE)
    const product = await productIdForPlan(stripe, kind)
    const yearly = await yearlyPriceIdForPlan(stripe, kind, product)
    products.push({ product, prices: [monthly, yearly] })
  }
  return products
}

export async function planSwitchPortalConfigurationId(stripe: Stripe): Promise<string> {
  const products = await portalProducts(stripe)
  const listed = await stripe.billingPortal.configurations.list({ limit: 100 })
  const existing = listed.data.find(
    (configuration) => configuration.active && configuration.metadata?.dream_realm_portal === PORTAL_CONFIG_TAG,
  )
  const features: Stripe.BillingPortal.ConfigurationCreateParams.Features = {
    customer_update: { enabled: false },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    subscription_cancel: { enabled: true, mode: 'at_period_end' },
    subscription_update: {
      enabled: true,
      default_allowed_updates: ['price'],
      proration_behavior: 'create_prorations',
      products,
    },
  }
  if (existing) {
    const updated = await stripe.billingPortal.configurations.update(existing.id, {
      features,
      metadata: { dream_realm_portal: PORTAL_CONFIG_TAG },
    })
    return updated.id
  }
  const created = await stripe.billingPortal.configurations.create({
    business_profile: { headline: 'Dream Realm billing' },
    features,
    metadata: { dream_realm_portal: PORTAL_CONFIG_TAG },
  })
  return created.id
}

export async function resolveSubscriptionPlan(
  stripe: Stripe,
  price: string | Stripe.Price | null | undefined,
  metadataPlan: string | undefined | null,
): Promise<PaidPlan | null> {
  const priceId = typeof price === 'string' ? price : price?.id
  const known = planFromPriceId(priceId)
  if (known) return known
  if (priceId) {
    try {
      const retrieved = typeof price === 'object' && price ? price : await stripe.prices.retrieve(priceId)
      const product = productIdFromPrice(retrieved)
      if (product) {
        for (const kind of ['seeker', 'disciple'] as const) {
          if ((await productIdForPlan(stripe, kind)) === product) return kind
        }
      }
    } catch {
      // Fall through to metadata when the price cannot be loaded.
    }
  }
  return planFromMetadata(metadataPlan)
}

export async function resolveSubscriptionInterval(
  stripe: Stripe,
  price: string | Stripe.Price | null | undefined,
  metadataInterval: string | undefined | null,
): Promise<BillingInterval | null> {
  const priceId = typeof price === 'string' ? price : price?.id
  const known = intervalFromPriceId(priceId)
  if (known) return known
  if (typeof price === 'object' && price?.recurring?.interval === 'year') return 'year'
  if (typeof price === 'object' && price?.recurring?.interval === 'month') return 'month'
  if (priceId) {
    try {
      const retrieved = await stripe.prices.retrieve(priceId)
      if (retrieved.recurring?.interval === 'year') return 'year'
      if (retrieved.recurring?.interval === 'month') return 'month'
    } catch {
      // Fall through to metadata when the price cannot be loaded.
    }
  }
  return metadataInterval === 'year' || metadataInterval === 'month' ? metadataInterval : null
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
