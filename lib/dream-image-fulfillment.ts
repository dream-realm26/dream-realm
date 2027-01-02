import { createId } from './ids'
import { dreamImagePack, ONE_TIME_DREAM_IMAGE_ADDON } from './dream-image-credits'
import {
  addDreamImageEmailCredits,
  findUserByEmail,
  getOneTimePassBySession,
  recordDreamImagePurchase,
  saveOneTimePass,
  setOneTimeBuyerEmail,
} from './store'

export async function fulfillDreamImageCreditSession(input: {
  sessionId: string
  userId: string
  packId: string
}): Promise<boolean> {
  const pack = dreamImagePack(input.packId)
  if (!pack || !input.userId || !input.sessionId) return false
  return recordDreamImagePurchase({
    id: createId('dip_'),
    stripeSessionId: input.sessionId,
    userId: input.userId,
    oneTimeSessionId: null,
    packId: pack.id,
    credits: pack.credits,
    amountCents: pack.amountCents,
  })
}

export async function fulfillOneTimeDreamImageAddon(sessionId: string, email: string | null): Promise<boolean> {
  if (!sessionId) return false
  const existing = await getOneTimePassBySession(sessionId)
  if (!existing) {
    await saveOneTimePass({
      id: createId('otp_'),
      stripeSessionId: sessionId,
      used: false,
      dreamImageCredits: 0,
      dreamImageDreamHash: null,
      buyerEmail: email,
      createdAt: new Date().toISOString(),
    })
  }
  const granted = await recordDreamImagePurchase({
    id: createId('dip_'),
    stripeSessionId: `${sessionId}:dream-images`,
    userId: null,
    oneTimeSessionId: sessionId,
    packId: 'one-time-5',
    credits: ONE_TIME_DREAM_IMAGE_ADDON.credits,
    amountCents: ONE_TIME_DREAM_IMAGE_ADDON.amountCents,
  })
  if (!granted) return false
  const buyerEmail = email?.trim().toLowerCase() || null
  if (buyerEmail) {
    await setOneTimeBuyerEmail(sessionId, buyerEmail)
    const account = await findUserByEmail(buyerEmail)
    if (account) {
      await addDreamImageEmailCredits(buyerEmail, ONE_TIME_DREAM_IMAGE_ADDON.credits)
      const { claimDreamImageCreditsForEmail } = await import('./store')
      await claimDreamImageCreditsForEmail(account.id, buyerEmail)
    } else {
      await addDreamImageEmailCredits(buyerEmail, ONE_TIME_DREAM_IMAGE_ADDON.credits)
    }
  }
  return true
}

export function checkoutEmail(session: {
  customer_details?: { email?: string | null } | null
  customer_email?: string | null
}): string | null {
  const email = session.customer_details?.email || session.customer_email || ''
  return email.trim().toLowerCase() || null
}
