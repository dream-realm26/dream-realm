import { createId } from '@/lib/ids'
import { JOURNAL_BODY_MAX, journalTitleFromDream, parseJournalInput } from '@/lib/journal'
import { getCurrentUser } from '@/lib/session'
import {
  deleteJournal,
  getDream,
  getJournal,
  getJournalByDreamId,
  listJournal,
  saveJournal,
  updateDreamUnfoldNote,
  updateJournal,
} from '@/lib/store'

const UNFOLD_MAX = 4000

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

  const fromDreamId = typeof parsedBody.body.fromDreamId === 'string' ? parsedBody.body.fromDreamId.trim() : ''
  if (fromDreamId) {
    return saveNoteFromDream(user!.id, fromDreamId, parsedBody.body.note)
  }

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
    dreamId: null,
    createdAt: now,
    updatedAt: now,
  })
  return Response.json({ entry })
}

async function saveNoteFromDream(userId: string, dreamId: string, rawNote: unknown) {
  const dream = await getDream(userId, dreamId)
  if (!dream) return Response.json({ error: 'That mapping could not be found.' }, { status: 404 })

  const noteSource = typeof rawNote === 'string' ? rawNote : dream.unfoldNote
  const note = noteSource.trim()
  if (!note) return Response.json({ error: 'Please write a private note first.' }, { status: 400 })
  if (note.length > UNFOLD_MAX || note.length > JOURNAL_BODY_MAX) {
    return Response.json({ error: `Please keep the follow-up under ${UNFOLD_MAX} characters.` }, { status: 400 })
  }

  const savedDream = await updateDreamUnfoldNote(userId, dreamId, note)
  if (!savedDream) return Response.json({ error: 'That mapping could not be found.' }, { status: 404 })

  const title = journalTitleFromDream(dream.title, dream.dreamDate)
  const existing = await getJournalByDreamId(userId, dreamId)
  if (existing) {
    const entry = await updateJournal(userId, existing.id, {
      title,
      body: note,
      entryDate: dream.dreamDate,
    })
    if (!entry) return Response.json({ error: 'That journal entry could not be found.' }, { status: 404 })
    return Response.json({ entry, dream: savedDream })
  }

  const now = new Date().toISOString()
  const entry = await saveJournal({
    id: createId('jnl_'),
    userId,
    title,
    body: note,
    mood: '',
    entryDate: dream.dreamDate,
    dreamId,
    createdAt: now,
    updatedAt: now,
  })
  return Response.json({ entry, dream: savedDream })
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
