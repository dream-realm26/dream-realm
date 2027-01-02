import { createId } from './ids'
import { dreamImagePack, ONE_TIME_DREAM_IMAGE_ADDON } from './dream-image-credits'
import { getOneTimePassBySession, recordDreamImagePurchase, saveOneTimePass } from './store'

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

export async function fulfillOneTimeDreamImageAddon(sessionId: string): Promise<boolean> {
  if (!sessionId) return false
  const existing = await getOneTimePassBySession(sessionId)
  if (!existing) {
    await saveOneTimePass({
      id: createId('otp_'),
      stripeSessionId: sessionId,
      used: false,
      dreamImageCredits: 0,
      dreamImageDreamHash: null,
      createdAt: new Date().toISOString(),
    })
  }
  return recordDreamImagePurchase({
    id: createId('dip_'),
    stripeSessionId: `${sessionId}:dream-images`,
    userId: null,
    oneTimeSessionId: sessionId,
    packId: 'one-time-5',
    credits: ONE_TIME_DREAM_IMAGE_ADDON.credits,
    amountCents: ONE_TIME_DREAM_IMAGE_ADDON.amountCents,
  })
}
