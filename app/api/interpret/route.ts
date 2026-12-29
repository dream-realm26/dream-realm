import { cookies } from 'next/headers'
import { interpretDisciple, interpretFree, interpretSeeker, logAiError, publicAiError } from '@/lib/ai'
import { createId } from '@/lib/ids'
import { getCurrentUser } from '@/lib/session'
import { getOneTimePassBySession, markOneTimePassUsed, saveDream } from '@/lib/store'

export const maxDuration = 300

const MAX_DREAM_LENGTH = 4000

export async function POST(req: Request) {
  let body: { dream?: unknown; tier?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const dream = typeof body.dream === 'string' ? body.dream.trim() : ''
  const tier = body.tier
  if (!dream) {
    return Response.json({ error: 'Please describe your dream.' }, { status: 400 })
  }
  if (dream.length > MAX_DREAM_LENGTH) {
    return Response.json({ error: `Please keep your dream under ${MAX_DREAM_LENGTH} characters.` }, { status: 400 })
  }

  try {
    if (tier === 'free') {
      const result = await interpretFree(dream)
      return Response.json({ result })
    }

    if (tier === 'seeker' || tier === 'disciple') {
      const user = await getCurrentUser()
      if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
      if (tier === 'seeker' && user.plan !== 'seeker' && user.plan !== 'disciple') {
        return Response.json({ error: 'A Seeker subscription is required.' }, { status: 403 })
      }
      if (tier === 'disciple' && user.plan !== 'disciple') {
        return Response.json({ error: 'A Disciple subscription is required.' }, { status: 403 })
      }

      const result = tier === 'seeker' ? await interpretSeeker(dream) : await interpretDisciple(dream, 'disciple')
      const record = await saveDream({
        id: createId('drm_'),
        userId: user.id,
        title: result.title,
        dreamText: dream,
        tier,
        result,
        createdAt: new Date().toISOString(),
      })
      return Response.json({ redirect: `/interpretations/${record.id}` })
    }

    if (tier === 'one-time') {
      const sessionId = cookies().get('dream_realm_onetime')?.value
      if (!sessionId) {
        return Response.json({ error: 'Please complete the $20 payment first.' }, { status: 402 })
      }
      const pass = await getOneTimePassBySession(sessionId)
      if (!pass || pass.used) {
        return Response.json({ error: 'Please complete the $20 payment first.' }, { status: 402 })
      }
      const result = await interpretDisciple(dream, 'one-time')
      await markOneTimePassUsed(sessionId)
      return Response.json({ result })
    }

    return Response.json({ error: 'Unknown interpretation type.' }, { status: 400 })
  } catch (error) {
    logAiError('interpret', error)
    return Response.json({ error: publicAiError(error) }, { status: 503 })
  }
}
