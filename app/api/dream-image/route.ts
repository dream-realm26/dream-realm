import { createDreamImage, logAiError, publicAiError } from '@/lib/ai'
import { createId } from '@/lib/ids'
import { getCurrentUser } from '@/lib/session'
import { countDreamImagesThisMonth, getDream, saveDreamImage } from '@/lib/store'

export const maxDuration = 300

const MONTHLY_LIMIT = 10

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  if (user.plan !== 'disciple') {
    return Response.json({ error: 'Dream Image is available on the Disciple Account.' }, { status: 403 })
  }

  let dreamId: string
  try {
    ;({ dreamId } = await req.json())
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const dream = await getDream(user.id, dreamId)
  if (!dream || dream.tier !== 'disciple') {
    return Response.json({ error: 'That Disciple reading could not be found.' }, { status: 404 })
  }

  const used = await countDreamImagesThisMonth(user.id)
  if (used >= MONTHLY_LIMIT) {
    return Response.json({ error: 'You have used all 10 Dream Images for this month.', imagesLeft: 0 }, { status: 429 })
  }

  try {
    const imageDataUrl = await createDreamImage(dream.dreamText)
    await saveDreamImage({
      id: createId('img_'),
      userId: user.id,
      dreamId: dream.id,
      imageDataUrl,
      createdAt: new Date().toISOString(),
    })
    return Response.json({ imageDataUrl, imagesLeft: MONTHLY_LIMIT - used - 1 })
  } catch (error) {
    logAiError('dream-image', error)
    return Response.json({ error: publicAiError(error) }, { status: 503 })
  }
}
