import { readFileSync } from 'node:fs'
import {
  canBuyDreamImageCredits,
  DREAM_IMAGE_PACKS,
  DREAM_IMAGE_PLANS_LINE,
  dreamImageCreditsOpen,
} from '../lib/dream-image-credits.ts'
import { DREAM_IMAGES_ENABLED } from '../lib/dream-images.ts'
import { createUser } from '../lib/store.ts'
import { fulfillDreamImageCreditSession } from '../lib/dream-image-fulfillment.ts'
import { getDreamImageCredits, getDreamImageSalesSummary, spendDreamImageCredit } from '../lib/store.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

assert(DREAM_IMAGES_ENABLED === false, 'Dream Images must stay off')
assert(dreamImageCreditsOpen() === false, 'Credit packs must stay closed while Dream Images are off')
assert(DREAM_IMAGE_PACKS.map((pack) => `${pack.credits}:${pack.amountCents}`).join(',') === '5:400,12:800,30:1500', 'Pack prices changed')
assert(
  DREAM_IMAGE_PLANS_LINE ===
    'Dream Images (coming soon): a separate one-time add-on, not part of the Seeker or Disciple monthly or yearly subscription. Credit packs: 5 for $4, 12 for $8, 30 for $15. One credit makes one image. Credits do not expire, and packs never renew automatically. Seeker and Disciple images are saved with your dreams. Free and one-time images are emailed to you and not stored.',
  'Plans line does not match the approved copy',
)
assert(canBuyDreamImageCredits('seeker') && canBuyDreamImageCredits('disciple') && canBuyDreamImageCredits('none'), 'Signed-in members should buy credits')

const limits = readFileSync(new URL('../lib/limits.ts', import.meta.url), 'utf8')
assert(!limits.includes('imageMonthly'), 'Monthly image allowance must be removed from limits')

const faq = readFileSync(new URL('../lib/faq.ts', import.meta.url), 'utf8')
assert(faq.includes(DREAM_IMAGE_PLANS_LINE), 'About FAQ is missing the Dream Images credit line')
assert(!faq.includes('up to 10 a month'), 'About FAQ still mentions the monthly image allowance')

const checkout = readFileSync(new URL('../app/api/checkout/route.ts', import.meta.url), 'utf8')
assert(checkout.includes('addDreamImages'), 'One-time checkout must offer the Dream Image add-on')

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')

const user = await createUser({
  email: `credits-${Date.now()}@example.com`,
  name: 'Credit Member',
  passwordHash: 'hash',
})
const sessionId = `cs_test_credits_${Date.now()}`
assert(await fulfillDreamImageCreditSession({ sessionId, userId: user.id, packId: 'pack-5' }), 'First credit grant failed')
assert(!(await fulfillDreamImageCreditSession({ sessionId, userId: user.id, packId: 'pack-5' })), 'A checkout session was credited twice')
assert((await getDreamImageCredits(user.id)) === 5, 'Credit balance was not stored')
assert((await spendDreamImageCredit(user.id)) === 4, 'Spending one credit failed')
assert((await spendDreamImageCredit(user.id)) === 3, 'Second credit spend failed')
const sales = await getDreamImageSalesSummary()
assert(sales.packsSold >= 1 && sales.creditsSold >= 5 && sales.revenueCents >= 400, 'Sales summary missed the purchase')

console.log('Dream Image credit packs, idempotent grants, and plan limits passed')
process.exit(0)
