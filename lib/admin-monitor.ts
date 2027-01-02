import { chicagoPeriodStart } from './email-usage'
import { getAiLimits } from './limits'
import { getSql, hasDatabase } from './store'
import {
  AI_CAP_FULL_RATIO,
  AI_CAP_WARN_RATIO,
  DEFAULT_AI_MONTHLY_CAP_USD,
} from './ai-prices'

export const DB_WARN_RATIO = 0.8
export const DB_LIMIT_FREE_BYTES = 500 * 1024 * 1024
export const DB_LIMIT_PRO_BYTES = 8 * 1024 * 1024 * 1024
export const ERROR_SPIKE_TODAY = 10

export const NO_DATA = 'No data yet'

async function db() {
  if (!hasDatabase()) return null
  return getSql()
}

export async function getAdminSetting(key: string, fallback: string): Promise<string> {
  const sql = await db()
  if (!sql) return fallback
  const rows = await sql`SELECT value FROM admin_settings WHERE key = ${key} LIMIT 1`
  return rows[0]?.value ? String(rows[0].value) : fallback
}

export async function setAdminSetting(key: string, value: string): Promise<void> {
  const sql = await db()
  if (!sql) return
  await sql`
    INSERT INTO admin_settings (key, value, updated_at)
    VALUES (${key}, ${value}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = NOW()
  `
}

function chicagoDayKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export async function loadAiSpending() {
  const sql = await db()
  if (!sql) return null
  const now = new Date()
  const day = chicagoPeriodStart(now, 'day').toISOString()
  const month = chicagoPeriodStart(now, 'month').toISOString()
  const rows = await sql`
    SELECT
      COUNT(*) FILTER (WHERE kind = 'mapping' AND success AND created_at >= ${day})::int AS mappings_today,
      COUNT(*) FILTER (WHERE kind = 'mapping' AND success AND created_at >= ${month})::int AS mappings_month,
      COUNT(*) FILTER (WHERE kind = 'dream-image' AND success AND created_at >= ${day})::int AS images_today,
      COUNT(*) FILTER (WHERE kind = 'dream-image' AND success AND created_at >= ${month})::int AS images_month,
      COALESCE(SUM(estimated_usd) FILTER (WHERE success AND created_at >= ${month}), 0)::float AS cost_month
    FROM ai_call_log
  `
  const cap = Number(await getAdminSetting('ai_monthly_cap_usd', String(DEFAULT_AI_MONTHLY_CAP_USD)))
  const cost = Number(rows[0]?.cost_month ?? 0)
  return {
    mappingsToday: Number(rows[0]?.mappings_today ?? 0),
    mappingsMonth: Number(rows[0]?.mappings_month ?? 0),
    imagesToday: Number(rows[0]?.images_today ?? 0),
    imagesMonth: Number(rows[0]?.images_month ?? 0),
    costMonth: cost,
    capUsd: Number.isFinite(cap) && cap > 0 ? cap : DEFAULT_AI_MONTHLY_CAP_USD,
    warn: cost >= (Number.isFinite(cap) && cap > 0 ? cap : DEFAULT_AI_MONTHLY_CAP_USD) * AI_CAP_WARN_RATIO,
    full: cost >= (Number.isFinite(cap) && cap > 0 ? cap : DEFAULT_AI_MONTHLY_CAP_USD) * AI_CAP_FULL_RATIO,
  }
}

export async function loadMembersRevenue() {
  const sql = await db()
  if (!sql) return null
  const month = chicagoPeriodStart(new Date(), 'month').toISOString()
  const week = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const users = await sql`
    SELECT
      COUNT(*) FILTER (WHERE plan = 'none')::int AS free_count,
      COUNT(*) FILTER (WHERE plan = 'seeker' AND COALESCE(billing_interval, 'month') = 'month')::int AS seeker_month,
      COUNT(*) FILTER (WHERE plan = 'seeker' AND billing_interval = 'year')::int AS seeker_year,
      COUNT(*) FILTER (WHERE plan = 'disciple' AND COALESCE(billing_interval, 'month') = 'month')::int AS disciple_month,
      COUNT(*) FILTER (WHERE plan = 'disciple' AND billing_interval = 'year')::int AS disciple_year,
      COUNT(*) FILTER (WHERE created_at >= ${week})::int AS signups_7d
    FROM users
  `
  const passes = await sql`SELECT COUNT(*)::int AS count FROM one_time_passes`
  const cancels = await sql`
    SELECT COUNT(*)::int AS count FROM billing_events
    WHERE kind = 'cancellation' AND created_at >= ${month}
  `
  const row = users[0] ?? {}
  const seekerMonth = Number(row.seeker_month ?? 0)
  const seekerYear = Number(row.seeker_year ?? 0)
  const discipleMonth = Number(row.disciple_month ?? 0)
  const discipleYear = Number(row.disciple_year ?? 0)
  const monthlyRevenue = seekerMonth * 16 + seekerYear * (160 / 12) + discipleMonth * 29 + discipleYear * (290 / 12)
  return {
    free: Number(row.free_count ?? 0),
    seekerMonth,
    seekerYear,
    discipleMonth,
    discipleYear,
    oneTime: Number(passes[0]?.count ?? 0),
    signups7d: Number(row.signups_7d ?? 0),
    cancellationsMonth: Number(cancels[0]?.count ?? 0),
    monthlyRevenue,
  }
}

export async function loadImageCreditsMonth() {
  const sql = await db()
  if (!sql) return null
  const month = chicagoPeriodStart(new Date(), 'month').toISOString()
  const rows = await sql`
    SELECT
      COUNT(*) FILTER (WHERE pack_id = 'pack-5' OR pack_id = 'one-time-5')::int AS pack_5,
      COUNT(*) FILTER (WHERE pack_id = 'pack-12')::int AS pack_12,
      COUNT(*) FILTER (WHERE pack_id = 'pack-30')::int AS pack_30,
      COALESCE(SUM(credits), 0)::int AS purchased,
      COALESCE(SUM(credits_used), 0)::int AS used,
      COALESCE(SUM(amount_cents), 0)::int AS revenue_cents
    FROM dream_image_purchases
    WHERE created_at >= ${month}
  `
  const purchased = Number(rows[0]?.purchased ?? 0)
  const used = Number(rows[0]?.used ?? 0)
  return {
    pack5: Number(rows[0]?.pack_5 ?? 0),
    pack12: Number(rows[0]?.pack_12 ?? 0),
    pack30: Number(rows[0]?.pack_30 ?? 0),
    purchased,
    used,
    unused: Math.max(0, purchased - used),
    revenueCents: Number(rows[0]?.revenue_cents ?? 0),
  }
}

export async function loadMappingActivity() {
  const sql = await db()
  if (!sql) return null
  const now = new Date()
  const days: Array<{ day: string; count: number }> = []
  for (let i = 13; i >= 0; i -= 1) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    days.push({ day: chicagoDayKey(date), count: 0 })
  }
  const start = chicagoPeriodStart(new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000), 'day').toISOString()
  const calls = await sql`
    SELECT created_at FROM ai_call_log
    WHERE kind = 'mapping' AND success AND created_at >= ${start}
  `
  const dreams = await sql`
    SELECT created_at FROM dreams WHERE created_at >= ${start}
  `
  const callDays = new Map<string, number>()
  const dreamDays = new Map<string, number>()
  for (const row of calls) {
    const key = chicagoDayKey(new Date(String(row.created_at)))
    callDays.set(key, (callDays.get(key) ?? 0) + 1)
  }
  for (const row of dreams) {
    const key = chicagoDayKey(new Date(String(row.created_at)))
    dreamDays.set(key, (dreamDays.get(key) ?? 0) + 1)
  }
  for (const bucket of days) {
    const callsForDay = callDays.get(bucket.day) ?? 0
    bucket.count = callsForDay > 0 ? callsForDay : (dreamDays.get(bucket.day) ?? 0)
  }
  const limit = getAiLimits().interpretFreeDaily
  const chicagoToday = chicagoDayKey(now)
  const utcToday = now.toISOString().slice(0, 10)
  const chicagoMonth = chicagoToday.slice(0, 7)
  const utcMonth = utcToday.slice(0, 7)
  const hits = await sql`
    SELECT
      COUNT(DISTINCT subject_key) FILTER (WHERE period = ${chicagoToday} OR period = ${utcToday})::int AS today,
      COUNT(DISTINCT subject_key) FILTER (WHERE period LIKE ${`${chicagoMonth}%`} OR period LIKE ${`${utcMonth}%`})::int AS month
    FROM ai_usage_counters
    WHERE kind = 'interpret_free' AND count >= ${limit}
  `
  return {
    days,
    freeLimitToday: Number(hits[0]?.today ?? 0),
    freeLimitMonth: Number(hits[0]?.month ?? 0),
  }
}

export async function loadErrors() {
  const sql = await db()
  if (!sql) return null
  const now = new Date()
  const day = chicagoPeriodStart(now, 'day').toISOString()
  const week = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const ai = await sql`
    SELECT
      COUNT(*) FILTER (WHERE NOT success AND created_at >= ${day})::int AS today,
      COUNT(*) FILTER (WHERE NOT success AND created_at >= ${week})::int AS week
    FROM ai_call_log
  `
  const payments = await sql`
    SELECT
      COUNT(*) FILTER (WHERE kind = 'payment_failed' AND created_at >= ${day})::int AS today,
      COUNT(*) FILTER (WHERE kind = 'payment_failed' AND created_at >= ${week})::int AS week
    FROM billing_events
  `
  const emails = await sql`
    SELECT
      COUNT(*) FILTER (WHERE NOT success AND sent_at >= ${day})::int AS today,
      COUNT(*) FILTER (WHERE NOT success AND sent_at >= ${week})::int AS week
    FROM email_send_log
  `
  const latest = await sql`
    SELECT created_at, kind, message FROM site_errors
    ORDER BY created_at DESC
    LIMIT 5
  `
  const today = Number(ai[0]?.today ?? 0) + Number(payments[0]?.today ?? 0) + Number(emails[0]?.today ?? 0)
  return {
    aiToday: Number(ai[0]?.today ?? 0),
    aiWeek: Number(ai[0]?.week ?? 0),
    paymentsToday: Number(payments[0]?.today ?? 0),
    paymentsWeek: Number(payments[0]?.week ?? 0),
    emailsToday: Number(emails[0]?.today ?? 0),
    emailsWeek: Number(emails[0]?.week ?? 0),
    latest: latest.map((row) => ({
      kind: String(row.kind),
      message: String(row.message),
    })),
    spike: today >= ERROR_SPIKE_TODAY,
    today,
  }
}

export async function loadSharedDreams() {
  const sql = await db()
  if (!sql) return null
  const rows = await sql`
    SELECT
      COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
      AVG(match_rating) FILTER (WHERE status = 'approved' AND match_rating IS NOT NULL)::float AS average
    FROM testimonies
  `
  return {
    pending: Number(rows[0]?.pending ?? 0),
    average: rows[0]?.average == null ? null : Number(rows[0].average),
  }
}

export async function loadTopSymbols() {
  const sql = await db()
  if (!sql) return null
  const month = chicagoPeriodStart(new Date(), 'month').toISOString()
  const rows = await sql`SELECT result FROM dreams WHERE created_at >= ${month}`
  const withRef = new Map<string, number>()
  const withoutRef = new Map<string, number>()
  for (const row of rows) {
    const result = row.result as { symbols?: Array<{ name?: string; scriptures?: unknown[] }> }
    for (const symbol of result?.symbols ?? []) {
      const name = symbol.name?.trim()
      if (!name) continue
      const bucket = symbol.scriptures && symbol.scriptures.length ? withRef : withoutRef
      bucket.set(name, (bucket.get(name) ?? 0) + 1)
    }
  }
  const top = (map: Map<string, number>) =>
    Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, count]) => ({ name, count }))
  return { withReference: top(withRef), withoutReference: top(withoutRef) }
}

export async function loadDatabaseSize() {
  const sql = await db()
  if (!sql) return null
  const rows = await sql`SELECT pg_database_size(current_database())::bigint AS size`
  const plan = await getAdminSetting('db_plan', 'free')
  const limit = plan === 'pro' ? DB_LIMIT_PRO_BYTES : DB_LIMIT_FREE_BYTES
  const size = Number(rows[0]?.size ?? 0)
  return { size, limit, plan, warn: size >= limit * DB_WARN_RATIO }
}

export async function loadTraffic() {
  const { loadVercelTraffic } = await import('./vercel-analytics')
  const vercel = await loadVercelTraffic().catch(() => null)
  if (vercel) return vercel

  const sql = await db()
  if (!sql) return null
  const now = new Date()
  const day = chicagoPeriodStart(now, 'day').toISOString()
  const week = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const month = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const counts = await sql`
    SELECT
      COUNT(*) FILTER (WHERE viewed_at >= ${day})::int AS views_today,
      COUNT(*) FILTER (WHERE viewed_at >= ${week})::int AS views_7d,
      COUNT(*) FILTER (WHERE viewed_at >= ${month})::int AS views_30d
    FROM page_views
  `
  const devices = await sql`
    SELECT device, COUNT(*)::int AS count
    FROM page_views
    WHERE viewed_at >= ${month}
    GROUP BY device
  `
  const pages = await sql`
    SELECT path, COUNT(*)::int AS count
    FROM page_views
    WHERE viewed_at >= ${month}
    GROUP BY path
    ORDER BY count DESC
    LIMIT 8
  `
  const total = devices.reduce((sum, row) => sum + Number(row.count ?? 0), 0)
  const pct = (device: string) => {
    const count = Number(devices.find((row) => String(row.device) === device)?.count ?? 0)
    return total ? Math.round((count / total) * 100) : 0
  }
  const viewsToday = Number(counts[0]?.views_today ?? 0)
  const views7d = Number(counts[0]?.views_7d ?? 0)
  const views30d = Number(counts[0]?.views_30d ?? 0)
  return {
    source: 'first-party' as const,
    visitorsToday: viewsToday,
    visitors7d: views7d,
    visitors30d: views30d,
    viewsToday,
    views7d,
    views30d,
    phone: pct('phone'),
    tablet: pct('tablet'),
    desktop: pct('desktop'),
    pages: pages.map((row) => ({ path: String(row.path), count: Number(row.count ?? 0) })),
  }
}

export async function safeLoad<T>(load: () => Promise<T | null>): Promise<T | null> {
  try {
    return await load()
  } catch {
    return null
  }
}
