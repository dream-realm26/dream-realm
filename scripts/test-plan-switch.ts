import { resolveBillingInterval, resolvePaidPlan } from '../lib/stripe.ts'

process.env.STRIPE_PRICE_SEEKER = 'price_seeker_month'
process.env.STRIPE_PRICE_SEEKER_YEARLY = 'price_seeker_year'
process.env.STRIPE_PRICE_DISCIPLE = 'price_disciple_month'
process.env.STRIPE_PRICE_DISCIPLE_YEARLY = 'price_disciple_year'

const upgrade = resolvePaidPlan('seeker', 'price_disciple_month')
if (upgrade !== 'disciple') {
  throw new Error(`Upgrade kept the old metadata plan: ${upgrade}`)
}
if (resolveBillingInterval('month', 'price_disciple_month') !== 'month') {
  throw new Error('Upgrade interval should follow the Disciple monthly price')
}

const downgrade = resolvePaidPlan('disciple', 'price_seeker_year')
if (downgrade !== 'seeker') {
  throw new Error(`Downgrade kept the old metadata plan: ${downgrade}`)
}
if (resolveBillingInterval('month', 'price_seeker_year') !== 'year') {
  throw new Error('Downgrade interval should follow the Seeker yearly price')
}

const unknown = resolvePaidPlan('disciple', 'price_unknown')
if (unknown !== 'disciple') {
  throw new Error(`Unknown price should fall back to metadata, got ${unknown}`)
}
if (resolvePaidPlan(undefined, 'price_unknown') !== null) {
  throw new Error('Unknown price with no metadata should stay unresolved')
}

console.log('plan switches follow the subscription price')
