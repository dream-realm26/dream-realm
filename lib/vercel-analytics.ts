import { chicagoPeriodStart } from './email-usage'

const PROJECT_ID = 'prj_3BrnTV5UgvNnKA2nyiOsvilRolQz'
const TEAM_ID = 'team_dydLR5acVZ2lqBa0WRA9fi0X'
const PATH_FILTER = "not startswith(requestPath, '/admin') and not startswith(requestPath, '/owner')"

type CountResult = { visitors: number; pageviews: number }

function token(): string {
  return process.env.VERCEL_TOKEN || process.env.VERCEL_ACCESS_TOKEN || ''
}

async function analyticsGet(path: string, params: Record<string, string>): Promise<unknown> {
  const access = token()
  if (!access) return null
  const url = new URL(`https://api.vercel.com/v1/query/web-analytics/${path}`)
  url.searchParams.set('projectId', PROJECT_ID)
  url.searchParams.set('teamId', TEAM_ID)
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${access}` },
    cache: 'no-store',
  })
  if (!response.ok) return null
  return response.json()
}

function readCount(payload: unknown): CountResult | null {
  if (!payload || typeof payload !== 'object') return null
  const data = (payload as { data?: { visitors?: unknown; pageviews?: unknown } }).data
  if (!data) return null
  return {
    visitors: Number(data.visitors ?? 0),
    pageviews: Number(data.pageviews ?? 0),
  }
}

export async function loadVercelTraffic() {
  if (!token()) return null
  const now = new Date()
  const today = chicagoPeriodStart(now, 'day').toISOString()
  const week = new Date(chicagoPeriodStart(now, 'day').getTime() - 6 * 24 * 60 * 60 * 1000).toISOString()
  const month = new Date(chicagoPeriodStart(now, 'day').getTime() - 29 * 24 * 60 * 60 * 1000).toISOString()
  const until = now.toISOString()
  const [todayCount, weekCount, monthCount, devices, pages] = await Promise.all([
    analyticsGet('visits/count', { since: today, until, filter: PATH_FILTER }),
    analyticsGet('visits/count', { since: week, until, filter: PATH_FILTER }),
    analyticsGet('visits/count', { since: month, until, filter: PATH_FILTER }),
    analyticsGet('visits/aggregate', { since: month, until, by: 'deviceType', filter: PATH_FILTER, limit: '10' }),
    analyticsGet('visits/aggregate', { since: month, until, by: 'requestPath', filter: PATH_FILTER, limit: '8' }),
  ])
  const todayData = readCount(todayCount)
  const weekData = readCount(weekCount)
  const monthData = readCount(monthCount)
  if (!todayData || !weekData || !monthData) return null

  const deviceRows = Array.isArray((devices as { data?: unknown })?.data)
    ? ((devices as { data: Array<{ deviceType?: string; pageviews?: number }> }).data)
    : []
  const pageRows = Array.isArray((pages as { data?: unknown })?.data)
    ? ((pages as { data: Array<{ requestPath?: string; pageviews?: number }> }).data)
    : []
  const total = deviceRows.reduce((sum, row) => sum + Number(row.pageviews ?? 0), 0)
  const pct = (names: string[]) => {
    const count = deviceRows
      .filter((row) => names.includes(String(row.deviceType ?? '').toLowerCase()))
      .reduce((sum, row) => sum + Number(row.pageviews ?? 0), 0)
    return total ? Math.round((count / total) * 100) : 0
  }

  return {
    source: 'vercel' as const,
    visitorsToday: todayData.visitors,
    visitors7d: weekData.visitors,
    visitors30d: monthData.visitors,
    viewsToday: todayData.pageviews,
    views7d: weekData.pageviews,
    views30d: monthData.pageviews,
    phone: pct(['mobile', 'phone']),
    tablet: pct(['tablet']),
    desktop: pct(['desktop']),
    pages: pageRows.map((row) => ({ path: String(row.requestPath ?? '/'), count: Number(row.pageviews ?? 0) })),
  }
}
