import { parseStoredDay } from '@/lib/dates'
import { audienceFromPlan, canUseFeature } from '@/lib/features'
import { getCurrentUser } from '@/lib/session'
import { deleteDream, getDream, updateDreamDate, updateDreamUnfoldNote } from '@/lib/store'

const UNFOLD_MAX = 4000

export async function PATCH(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  if (user.effectivePlan !== 'seeker' && user.effectivePlan !== 'disciple') {
    return Response.json({ error: 'A Seeker or Disciple subscription is required.' }, { status: 403 })
  }

  let body: { id?: unknown; dreamDate?: unknown; unfoldNote?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const id = typeof body.id === 'string' ? body.id.trim() : ''
  if (!id) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const current = await getDream(user.id, id)
  if (!current) return Response.json({ error: 'That dream could not be found.' }, { status: 404 })

  if (body.unfoldNote !== undefined) {
    if (!canUseFeature(audienceFromPlan(user.effectivePlan), 'unfoldNote')) {
      return Response.json({ error: 'Available on Seeker.' }, { status: 403 })
    }
    if (typeof body.unfoldNote !== 'string') {
      return Response.json({ error: 'Please write a short follow-up note.' }, { status: 400 })
    }
    const note = body.unfoldNote.trim()
    if (note.length > UNFOLD_MAX) {
      return Response.json({ error: `Please keep the follow-up under ${UNFOLD_MAX} characters.` }, { status: 400 })
    }
    const dream = await updateDreamUnfoldNote(user.id, id, note)
    if (!dream) return Response.json({ error: 'That dream could not be found.' }, { status: 404 })
    return Response.json({ dream })
  }

  const parsed = parseStoredDay(body.dreamDate, { label: 'dream date' })
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })
  if (body.dreamDate == null || body.dreamDate === '') {
    return Response.json({ error: 'Please choose a valid dream date.' }, { status: 400 })
  }

  const dream = await updateDreamDate(user.id, id, parsed.date)
  if (!dream) return Response.json({ error: 'That dream could not be found.' }, { status: 404 })
  return Response.json({ dream })
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  if (user.effectivePlan !== 'seeker' && user.effectivePlan !== 'disciple') {
    return Response.json({ error: 'A Seeker or Disciple subscription is required.' }, { status: 403 })
  }

  let body: { id?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const id = typeof body.id === 'string' ? body.id.trim() : ''
  if (!id) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const deleted = await deleteDream(user.id, id)
  if (!deleted) return Response.json({ error: 'That dream could not be found.' }, { status: 404 })
  return Response.json({ ok: true })
}
