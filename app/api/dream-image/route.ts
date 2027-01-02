import { createDreamImage, isAiCreditsError, logAiError, publicAiError } from '@/lib/ai'
import { aiMockEnabled, mockCreateDreamImage } from '@/lib/ai-mock'
import { DREAM_IMAGE_NO_CREDITS } from '@/lib/dream-image-credits'
import { DREAM_IMAGES_COMING_SOON, isDreamImagesEnabled } from '@/lib/dream-images'
import { createId } from '@/lib/ids'
import { getAiLimits, inFlightMessage, rateLimitMessage, utcMinuteKey } from '@/lib/limits'
import { readJsonBody } from '@/lib/request'
import { getCurrentUser } from '@/lib/session'
import {
  getDream,
  getDreamImageCredits,
  listDreamImages,
  markDreamImageCreditUsed,
  refundDreamImageCredit,
  saveDreamImage,
  spendDreamImageCredit,
  unmarkDreamImageCreditUsed,
} from '@/lib/store'
import { acquireInflight, releaseInflight, reserveUsage } from '@/lib/usage'

export const maxDuration = 300

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  if (!isDreamImagesEnabled()) {
    return Response.json(
      { notice: DREAM_IMAGES_COMING_SOON, error: DREAM_IMAGES_COMING_SOON },
      { status: 503 },
    )
  }

  const parsed = await readJsonBody<{ dreamId?: unknown }>(req)
  if (!parsed.ok) return parsed.response
  const dreamId = typeof parsed.body.dreamId === 'string' ? parsed.body.dreamId.trim() : ''
  if (!dreamId) {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const dream = await getDream(user.id, dreamId)
  if (!dream) {
    return Response.json({ error: 'That mapping could not be found.' }, { status: 404 })
  }

  const limits = getAiLimits()
  const subjectKey = `user:${user.id}`
  const rate = await reserveUsage(subjectKey, 'rate_image', utcMinuteKey(), limits.rateImagePerMinute)
  if (!rate.ok) {
    return Response.json({ error: rateLimitMessage('dream image') }, { status: 429 })
  }

  const recent = (await listDreamImages(user.id, dream.id)).find((image) => {
    return Date.now() - new Date(image.createdAt).getTime() < 30_000
  })
  if (recent) {
    return Response.json({
      imageDataUrl: recent.imageDataUrl,
      creditsLeft: await getDreamImageCredits(user.id),
    })
  }

  const lockKey = `image:${user.id}:${dream.id}`
  const locked = await acquireInflight(lockKey)
  if (!locked) {
    return Response.json({ error: inFlightMessage() }, { status: 409 })
  }

  try {
    const creditsLeft = await spendDreamImageCredit(user.id)
    if (creditsLeft == null) {
      return Response.json({ error: DREAM_IMAGE_NO_CREDITS, creditsLeft: 0 }, { status: 402 })
    }
    await markDreamImageCreditUsed({ userId: user.id })

    try {
      const imageDataUrl = aiMockEnabled() ? await mockCreateDreamImage() : await createDreamImage(dream.dreamText)
      await saveDreamImage({
        id: createId('img_'),
        userId: user.id,
        dreamId: dream.id,
        imageDataUrl,
        createdAt: new Date().toISOString(),
      })
      return Response.json({ imageDataUrl, creditsLeft })
    } catch (error) {
      await refundDreamImageCredit(user.id)
      await unmarkDreamImageCreditUsed({ userId: user.id })
      logAiError('dream-image', error)
      if (isAiCreditsError(error)) {
        return Response.json({ notice: 'Coming soon feature' }, { status: 503 })
      }
      return Response.json({ error: publicAiError(error) }, { status: 503 })
    }
  } finally {
    await releaseInflight(lockKey)
  }
}
