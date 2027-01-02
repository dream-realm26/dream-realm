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
import {
  listOpenSymbolWordReviews,
  normalizeReviewWord,
  setSymbolWordReviewStatus,
  titleCaseSymbol,
} from '@/lib/symbol-review'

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
  const reviews = await listOpenSymbolWordReviews()
  return Response.json({ map, history, reviews })
}

export async function POST(req: Request) {
  const user = await ownerUser()
  if (!user) return Response.json({ error: 'Not allowed.' }, { status: 403 })

  let body: {
    action?: unknown
    groups?: unknown
    priority?: unknown
    summary?: unknown
    historyId?: unknown
    word?: unknown
    group?: unknown
  }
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
      return Response.json({ map, history: await listSynonymHistory(), reviews: await listOpenSymbolWordReviews() })
    }

    if (body.action === 'reject-word') {
      const word = typeof body.word === 'string' ? body.word : ''
      await setSymbolWordReviewStatus(word, 'rejected')
      const map = await ensureSynonymMapLoaded()
      return Response.json({ map, history: await listSynonymHistory(), reviews: await listOpenSymbolWordReviews() })
    }

    if (body.action === 'approve-word' || body.action === 'new-symbol') {
      const word = normalizeReviewWord(typeof body.word === 'string' ? body.word : '')
      if (!word) return Response.json({ error: 'Choose a word to review.' }, { status: 400 })
      const current = await ensureSynonymMapLoaded()
      const groups = current.groups.map((group) => ({
        canonical: group.canonical,
        variants: [...group.variants],
        wordStudy: group.wordStudy,
      }))
      const priority = [...current.priority]
      let summary = ''
      if (body.action === 'approve-word') {
        const groupName = typeof body.group === 'string' ? body.group.trim() : ''
        const target = groups.find((group) => group.canonical === groupName)
        if (!target) return Response.json({ error: 'Choose a symbol group for this word.' }, { status: 400 })
        if (!target.variants.some((item) => item.toLowerCase() === word)) target.variants.push(word)
        summary = `Add "${word}" to ${target.canonical}.`
      } else {
        const canonical = titleCaseSymbol(word)
        if (groups.some((group) => group.canonical.toLowerCase() === canonical.toLowerCase())) {
          return Response.json({ error: `${canonical} is already a symbol.` }, { status: 400 })
        }
        groups.push({ canonical, variants: [word], wordStudy: undefined })
        priority.push(canonical)
        summary = `Add the group ${canonical}.`
      }
      const document = { groups, priority }
      const error = validateSynonymMap(document)
      if (error) return Response.json({ error }, { status: 400 })
      const map = await saveSynonymMap(document, summary, user.email)
      await setSymbolWordReviewStatus(word, 'resolved')
      return Response.json({ map, history: await listSynonymHistory(), reviews: await listOpenSymbolWordReviews() })
    }

    const document = readDocument(body)
    if (!document) return Response.json({ error: 'The synonym map was incomplete.' }, { status: 400 })
    const error = validateSynonymMap(document)
    if (error) return Response.json({ error }, { status: 400 })
    const summary = typeof body.summary === 'string' && body.summary.trim() ? body.summary.trim().slice(0, 240) : 'Updated the synonym map'
    const map = await saveSynonymMap(document, summary, user.email)
    return Response.json({ map, history: await listSynonymHistory(), reviews: await listOpenSymbolWordReviews() })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The synonym map could not be saved.'
    return Response.json({ error: message }, { status: 400 })
  }
}
