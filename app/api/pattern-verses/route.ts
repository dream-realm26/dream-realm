import { audienceFromPlan, canUseFeature } from '@/lib/features'
import { getCurrentUser } from '@/lib/session'
import { biblicalVersesForSymbol } from '@/lib/symbol-bible'
import { ensureSynonymMapLoaded } from '@/lib/synonym-map'

const PAGE_SIZE = 20

export async function GET(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  if (!canUseFeature(audienceFromPlan(user.effectivePlan), 'patterns')) {
    return Response.json({ error: 'Available on Disciple.' }, { status: 403 })
  }

  const url = new URL(req.url)
  const symbol = url.searchParams.get('symbol')?.trim() ?? ''
  if (!symbol || symbol.length > 80) {
    return Response.json({ error: 'Please choose a symbol.' }, { status: 400 })
  }

  const offsetRaw = Number(url.searchParams.get('offset') ?? '0')
  const offset = Number.isFinite(offsetRaw) ? Math.max(0, Math.floor(offsetRaw)) : 0
  await ensureSynonymMapLoaded()
  const list = biblicalVersesForSymbol(symbol)
  if (!list) return Response.json({ error: 'No King James verses were found for that symbol.' }, { status: 404 })

  return Response.json({
    symbol: list.symbol,
    total: list.verses.length,
    offset,
    verses: list.verses.slice(offset, offset + PAGE_SIZE),
  })
}
