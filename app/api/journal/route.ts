import { createId } from '@/lib/ids'
import { parseJournalInput } from '@/lib/journal'
import { getCurrentUser } from '@/lib/session'
import { deleteJournal, getJournal, listJournal, saveJournal, updateJournal } from '@/lib/store'

function memberError(user: { plan: string; effectivePlan?: string } | null) {
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  const plan = user.effectivePlan ?? user.plan
  if (plan !== 'seeker' && plan !== 'disciple') {
    return Response.json({ error: 'A Seeker or Disciple subscription is required.' }, { status: 403 })
  }
  return null
}

async function readBody(req: Request) {
  try {
    return { ok: true as const, body: (await req.json()) as Record<string, unknown> }
  } catch {
    return { ok: false as const, response: Response.json({ error: 'Invalid request.' }, { status: 400 }) }
  }
}

export async function GET() {
  const user = await getCurrentUser()
  const denied = memberError(user)
  if (denied) return denied
  return Response.json({ entries: await listJournal(user!.id) })
}

export async function POST(req: Request) {
  const user = await getCurrentUser()
  const denied = memberError(user)
  if (denied) return denied

  const parsedBody = await readBody(req)
  if (!parsedBody.ok) return parsedBody.response
  const parsed = parseJournalInput(parsedBody.body)
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })

  const now = new Date().toISOString()
  const entry = await saveJournal({
    id: createId('jnl_'),
    userId: user!.id,
    title: parsed.value.title,
    body: parsed.value.body,
    mood: parsed.value.mood,
    entryDate: parsed.value.entryDate,
    createdAt: now,
    updatedAt: now,
  })
  return Response.json({ entry })
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser()
  const denied = memberError(user)
  if (denied) return denied

  const parsedBody = await readBody(req)
  if (!parsedBody.ok) return parsedBody.response
  const id = typeof parsedBody.body.id === 'string' ? parsedBody.body.id.trim() : ''
  if (!id) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const current = await getJournal(user!.id, id)
  if (!current) return Response.json({ error: 'That journal entry could not be found.' }, { status: 404 })

  const parsed = parseJournalInput(parsedBody.body, {
    partial: true,
    current: {
      title: current.title,
      body: current.body,
      mood: current.mood,
      entryDate: current.entryDate,
    },
  })
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })

  const entry = await updateJournal(user!.id, id, parsed.value)
  if (!entry) return Response.json({ error: 'That journal entry could not be found.' }, { status: 404 })
  return Response.json({ entry })
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser()
  const denied = memberError(user)
  if (denied) return denied

  const parsedBody = await readBody(req)
  if (!parsedBody.ok) return parsedBody.response
  const id = typeof parsedBody.body.id === 'string' ? parsedBody.body.id.trim() : ''
  if (!id) return Response.json({ error: 'Invalid request.' }, { status: 400 })

  const removed = await deleteJournal(user!.id, id)
  if (!removed) return Response.json({ error: 'That journal entry could not be found.' }, { status: 404 })
  return Response.json({ ok: true })
}
