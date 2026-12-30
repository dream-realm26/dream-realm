import { createId } from '@/lib/ids'
import { audienceFromPlan, canUseFeature } from '@/lib/features'
import { getCurrentUser } from '@/lib/session'
import { createReadingShare, getActiveShareForDream, getDream, revokeReadingShare } from '@/lib/store'
import { appUrl } from '@/lib/stripe'

async function requireDiscipleDream(dreamId: string) {
  const user = await getCurrentUser()
  if (!user) return { error: Response.json({ error: 'Please sign in first.' }, { status: 401 }) }
  if (!canUseFeature(audienceFromPlan(user.effectivePlan), 'sharePrivately')) {
    return { error: Response.json({ error: 'Available on Disciple.' }, { status: 403 }) }
  }
  const dream = await getDream(user.id, dreamId)
  if (!dream) return { error: Response.json({ error: 'That dream could not be found.' }, { status: 404 }) }
  return { user, dream }
}

export async function POST(req: Request) {
  let body: { dreamId?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }
  const dreamId = typeof body.dreamId === 'string' ? body.dreamId.trim() : ''
  if (!dreamId) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const access = await requireDiscipleDream(dreamId)
  if ('error' in access && access.error) return access.error

  const share = await createReadingShare(access.user!.id, dreamId, createId('shr_'))
  return Response.json({ url: `${appUrl()}/share/${share.token}`, token: share.token })
}

export async function DELETE(req: Request) {
  let body: { dreamId?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }
  const dreamId = typeof body.dreamId === 'string' ? body.dreamId.trim() : ''
  if (!dreamId) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const access = await requireDiscipleDream(dreamId)
  if ('error' in access && access.error) return access.error

  await revokeReadingShare(access.user!.id, dreamId)
  return Response.json({ ok: true })
}

export async function GET(req: Request) {
  const dreamId = new URL(req.url).searchParams.get('dreamId')?.trim() ?? ''
  if (!dreamId) return Response.json({ error: 'Invalid request.' }, { status: 400 })
  const access = await requireDiscipleDream(dreamId)
  if ('error' in access && access.error) return access.error
  const share = await getActiveShareForDream(access.user!.id, dreamId)
  return Response.json({ url: share ? `${appUrl()}/share/${share.token}` : null })
}
