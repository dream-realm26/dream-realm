import { parseStoredDay } from '@/lib/dates'
import { getCurrentUser } from '@/lib/session'
import { getDream, updateDreamDate } from '@/lib/store'

export async function PATCH(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  if (user.plan !== 'seeker' && user.plan !== 'disciple') {
    return Response.json({ error: 'A Seeker or Disciple subscription is required.' }, { status: 403 })
  }

  let body: { id?: unknown; dreamDate?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const id = typeof body.id === 'string' ? body.id.trim() : ''
  if (!id) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const parsed = parseStoredDay(body.dreamDate, { label: 'dream date' })
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })
  if (body.dreamDate == null || body.dreamDate === '') {
    return Response.json({ error: 'Please choose a valid dream date.' }, { status: 400 })
  }

  const current = await getDream(user.id, id)
  if (!current) return Response.json({ error: 'That dream could not be found.' }, { status: 404 })

  const dream = await updateDreamDate(user.id, id, parsed.date)
  if (!dream) return Response.json({ error: 'That dream could not be found.' }, { status: 404 })
  return Response.json({ dream })
}
