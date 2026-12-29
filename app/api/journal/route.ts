import { createId } from '@/lib/ids'
import { getCurrentUser } from '@/lib/session'
import { listJournal, saveJournal } from '@/lib/store'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  return Response.json({ entries: await listJournal(user.id) })
}

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  if (user.plan !== 'seeker' && user.plan !== 'disciple') {
    return Response.json({ error: 'A Seeker or Disciple subscription is required.' }, { status: 403 })
  }

  let body: { title?: string; body?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }
  const text = body.body?.trim() ?? ''
  if (!text) return Response.json({ error: 'Please write a journal entry.' }, { status: 400 })

  const entry = await saveJournal({
    id: createId('jnl_'),
    userId: user.id,
    title: body.title?.trim() || text.slice(0, 42),
    body: text,
    createdAt: new Date().toISOString(),
  })
  return Response.json({ entry })
}
