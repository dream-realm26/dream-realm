import { createHash } from 'node:crypto'
import { cookies } from 'next/headers'
import { createDreamImage, isAiCreditsError, logAiError, publicAiError } from '@/lib/ai'
import { aiMockEnabled, mockCreateDreamImage } from '@/lib/ai-mock'
import { DREAM_IMAGE_NO_CREDITS } from '@/lib/dream-image-credits'
import { DREAM_IMAGES_COMING_SOON, isDreamImagesEnabled } from '@/lib/dream-images'
import { getAiLimits, rateLimitMessage, utcMinuteKey } from '@/lib/limits'
import { readJsonBody } from '@/lib/request'
import {
  getOneTimePassBySession,
  markDreamImageCreditUsed,
  refundOneTimeDreamImageCredit,
  spendOneTimeDreamImageCredit,
  unmarkDreamImageCreditUsed,
} from '@/lib/store'
import { reserveUsage } from '@/lib/usage'

export const maxDuration = 300

function dreamHash(dream: string): string {
  return createHash('sha256').update(dream.trim()).digest('hex')
}

export async function GET() {
  const sessionId = (await cookies()).get('dream_realm_onetime')?.value
  if (!sessionId) return Response.json({ creditsLeft: 0 })
  const pass = await getOneTimePassBySession(sessionId)
  return Response.json({ creditsLeft: pass?.dreamImageCredits ?? 0 })
}

export async function POST(req: Request) {
  if (!isDreamImagesEnabled()) {
    return Response.json(
      { notice: DREAM_IMAGES_COMING_SOON, error: DREAM_IMAGES_COMING_SOON },
      { status: 503 },
    )
  }

  const sessionId = (await cookies()).get('dream_realm_onetime')?.value
  if (!sessionId) return Response.json({ error: 'Complete the one-time payment first.' }, { status: 402 })
  const pass = await getOneTimePassBySession(sessionId)
  if (!pass) return Response.json({ error: 'Complete the one-time payment first.' }, { status: 402 })

  const parsed = await readJsonBody<{ dream?: unknown }>(req)
  if (!parsed.ok) return parsed.response
  const dream = typeof parsed.body.dream === 'string' ? parsed.body.dream.trim() : ''
  if (!dream) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const limits = getAiLimits()
  if (dream.length > limits.dreamTextMax) {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const rate = await reserveUsage(`onetime:${sessionId}`, 'rate_image', utcMinuteKey(), limits.rateImagePerMinute)
  if (!rate.ok) {
    return Response.json({ error: rateLimitMessage('dream image') }, { status: 429 })
  }

  const creditsLeft = await spendOneTimeDreamImageCredit(sessionId, dreamHash(dream))
  if (creditsLeft == null) {
    return Response.json({ error: DREAM_IMAGE_NO_CREDITS, creditsLeft: 0 }, { status: 402 })
  }
  await markDreamImageCreditUsed({ oneTimeSessionId: sessionId })

  try {
    const imageDataUrl = aiMockEnabled() ? await mockCreateDreamImage() : await createDreamImage(dream)
    return Response.json({ imageDataUrl, creditsLeft })
  } catch (error) {
    await refundOneTimeDreamImageCredit(sessionId)
    await unmarkDreamImageCreditUsed({ oneTimeSessionId: sessionId })
    logAiError('one-time-dream-image', error)
    if (isAiCreditsError(error)) {
      return Response.json({ notice: 'Coming soon feature' }, { status: 503 })
    }
    return Response.json({ error: publicAiError(error) }, { status: 503 })
  }
}
