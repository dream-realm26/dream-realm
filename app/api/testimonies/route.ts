import { getCurrentUser } from '@/lib/session'
import { getOpenTestimonyForDream } from '@/lib/store'
import { submitTestimony, withdrawMemberTestimony } from '@/lib/testimony-actions'

export async function GET(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  const dreamId = new URL(req.url).searchParams.get('dreamId')?.trim() ?? ''
  if (!dreamId) return Response.json({ error: 'Invalid request.' }, { status: 400 })
  const testimony = await getOpenTestimonyForDream(user.id, dreamId)
  return Response.json({
    testimony: testimony
      ? { id: testimony.id, status: testimony.status, displayName: testimony.displayName }
      : null,
  })
}

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })

  let body: {
    dreamId?: unknown
    whatHappened?: unknown
    matchRating?: unknown
    displayChoice?: unknown
    consent?: unknown
  }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const dreamId = typeof body.dreamId === 'string' ? body.dreamId.trim() : ''
  if (!dreamId) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const result = await submitTestimony({
    userId: user.id,
    plan: user.effectivePlan,
    accountName: user.name,
    dreamId,
    whatHappened: body.whatHappened,
    matchRating: body.matchRating,
    displayChoice: body.displayChoice,
    consent: body.consent,
  })
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status })
  return Response.json({
    testimony: { id: result.testimony.id, status: result.testimony.status, displayName: result.testimony.displayName },
  })
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })

  let body: { dreamId?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }
  const dreamId = typeof body.dreamId === 'string' ? body.dreamId.trim() : ''
  if (!dreamId) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const result = await withdrawMemberTestimony(user.id, dreamId, user.effectivePlan)
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status })
  return Response.json({ ok: true })
}
