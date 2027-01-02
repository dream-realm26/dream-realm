import { isOwnerEmail } from '@/lib/marketing'
import { getCurrentUser } from '@/lib/session'
import { setAdminSetting } from '@/lib/admin-monitor'

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user || !isOwnerEmail(user.email)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 })
  }
  let body: { aiMonthlyCapUsd?: unknown; dbPlan?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }
  if (body.aiMonthlyCapUsd != null) {
    const cap = Number(body.aiMonthlyCapUsd)
    if (!Number.isFinite(cap) || cap <= 0) {
      return Response.json({ error: 'Enter a monthly AI cap above zero.' }, { status: 400 })
    }
    await setAdminSetting('ai_monthly_cap_usd', String(cap))
  }
  if (body.dbPlan === 'free' || body.dbPlan === 'pro') {
    await setAdminSetting('db_plan', body.dbPlan)
  }
  return Response.json({ ok: true })
}
