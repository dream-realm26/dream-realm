import { createId } from '@/lib/ids'
import { deviceFromUserAgent, isBotUserAgent, shouldSkipPageView } from '@/lib/page-view'
import { getSql, hasDatabase } from '@/lib/store'

export async function POST(req: Request) {
  const userAgent = req.headers.get('user-agent') ?? ''
  if (isBotUserAgent(userAgent)) return Response.json({ ok: true })

  let path = ''
  try {
    const body = (await req.json()) as { path?: unknown }
    path = typeof body.path === 'string' ? body.path.slice(0, 200) : ''
  } catch {
    return Response.json({ ok: true })
  }
  if (!path.startsWith('/') || shouldSkipPageView(path)) return Response.json({ ok: true })
  if (!hasDatabase()) return Response.json({ ok: true })

  try {
    const db = await getSql()
    if (db) {
      await db`
        INSERT INTO page_views (id, viewed_at, path, device)
        VALUES (${createId('pv_')}, NOW(), ${path}, ${deviceFromUserAgent(userAgent)})
      `
    }
  } catch {
    // A missed page view must not affect the visit.
  }
  return Response.json({ ok: true })
}
