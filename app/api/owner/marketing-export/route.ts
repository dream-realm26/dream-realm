import { getCurrentUser } from '@/lib/session'
import { isOwnerEmail, csvCell } from '@/lib/marketing'
import { listMarketingOptIns } from '@/lib/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  const user = await getCurrentUser()
  if (!user || !isOwnerEmail(user.email)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 })
  }

  const rows = await listMarketingOptIns()
  const lines = ['email,name,opted_in_at']
  for (const row of rows) {
    lines.push([csvCell(row.email), csvCell(row.name), csvCell(row.optedInAt ?? '')].join(','))
  }

  return new Response(lines.join('\n') + '\n', {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="dream-realm-marketing-opt-ins.csv"',
    },
  })
}
