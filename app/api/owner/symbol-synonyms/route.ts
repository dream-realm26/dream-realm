import { isOwnerEmail } from '@/lib/marketing'
import { getCurrentUser } from '@/lib/session'
import {
  ensureSynonymMapLoaded,
  listSynonymHistory,
  restoreSynonymVersion,
  saveSynonymMap,
  validateSynonymMap,
  type SynonymMapDocument,
} from '@/lib/synonym-map'
import type { SymbolSynonymGroup } from '@/lib/symbol-synonyms'

async function ownerUser() {
  const user = await getCurrentUser()
  if (!user || !isOwnerEmail(user.email)) return null
  return user
}

function readDocument(body: { groups?: unknown; priority?: unknown }): SynonymMapDocument | null {
  if (!Array.isArray(body.groups)) return null
  const groups: SymbolSynonymGroup[] = []
  for (const item of body.groups) {
    if (!item || typeof item !== 'object') return null
    const row = item as { canonical?: unknown; variants?: unknown; wordStudy?: SymbolSynonymGroup['wordStudy'] }
    if (typeof row.canonical !== 'string' || !Array.isArray(row.variants)) return null
    groups.push({
      canonical: row.canonical,
      variants: row.variants.filter((word): word is string => typeof word === 'string'),
      wordStudy: row.wordStudy,
    })
  }
  const priority = Array.isArray(body.priority)
    ? body.priority.filter((item): item is string => typeof item === 'string')
    : groups.map((group) => group.canonical)
  return { groups, priority }
}

export async function GET() {
  if (!(await ownerUser())) return Response.json({ error: 'Not allowed.' }, { status: 403 })
  const map = await ensureSynonymMapLoaded()
  const history = await listSynonymHistory()
  return Response.json({ map, history })
}

export async function POST(req: Request) {
  const user = await ownerUser()
  if (!user) return Response.json({ error: 'Not allowed.' }, { status: 403 })

  let body: { action?: unknown; groups?: unknown; priority?: unknown; summary?: unknown; historyId?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  try {
    if (body.action === 'restore') {
      const historyId = typeof body.historyId === 'string' ? body.historyId : ''
      if (!historyId) return Response.json({ error: 'Choose a version to restore.' }, { status: 400 })
      const map = await restoreSynonymVersion(historyId, user.email)
      return Response.json({ map, history: await listSynonymHistory() })
    }

    const document = readDocument(body)
    if (!document) return Response.json({ error: 'The synonym map was incomplete.' }, { status: 400 })
    const error = validateSynonymMap(document)
    if (error) return Response.json({ error }, { status: 400 })
    const summary = typeof body.summary === 'string' && body.summary.trim() ? body.summary.trim().slice(0, 240) : 'Updated the synonym map'
    const map = await saveSynonymMap(document, summary, user.email)
    return Response.json({ map, history: await listSynonymHistory() })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The synonym map could not be saved.'
    return Response.json({ error: message }, { status: 400 })
  }
}
