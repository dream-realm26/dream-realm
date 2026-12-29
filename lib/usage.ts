import { getSql, hasDatabase } from './store'

type MemoryLimits = {
  counters: Map<string, number>
  inflight: Map<string, number>
  idempotency: Map<string, { response: unknown; createdAt: number }>
}

const globalLimits = globalThis as typeof globalThis & { __dreamRealmLimits?: MemoryLimits }

function memoryLimits(): MemoryLimits {
  if (!globalLimits.__dreamRealmLimits) {
    globalLimits.__dreamRealmLimits = {
      counters: new Map(),
      inflight: new Map(),
      idempotency: new Map(),
    }
  }
  return globalLimits.__dreamRealmLimits
}

function counterKey(subjectKey: string, kind: string, period: string): string {
  return `${subjectKey}|${kind}|${period}`
}

const INFLIGHT_TTL_MS = 90_000
const IDEMPOTENCY_TTL_MS = 120_000

export async function getUsageCount(subjectKey: string, kind: string, period: string): Promise<number> {
  if (!hasDatabase()) {
    return memoryLimits().counters.get(counterKey(subjectKey, kind, period)) ?? 0
  }
  const db = await getSql()
  if (!db) return 0
  const rows = await db`
    SELECT count FROM ai_usage_counters
    WHERE subject_key = ${subjectKey} AND kind = ${kind} AND period = ${period}
    LIMIT 1
  `
  return rows[0] ? Number(rows[0].count) : 0
}

export async function ensureUsageFloor(
  subjectKey: string,
  kind: string,
  period: string,
  floor: number,
): Promise<void> {
  if (floor <= 0) return
  if (!hasDatabase()) {
    const key = counterKey(subjectKey, kind, period)
    const current = memoryLimits().counters.get(key) ?? 0
    if (current < floor) memoryLimits().counters.set(key, floor)
    return
  }
  const db = await getSql()
  if (!db) return
  await db`
    INSERT INTO ai_usage_counters (subject_key, kind, period, count, updated_at)
    VALUES (${subjectKey}, ${kind}, ${period}, ${floor}, NOW())
    ON CONFLICT (subject_key, kind, period)
    DO UPDATE SET
      count = GREATEST(ai_usage_counters.count, ${floor}),
      updated_at = NOW()
  `
}

export async function reserveUsage(
  subjectKey: string,
  kind: string,
  period: string,
  limit: number,
): Promise<{ ok: true; count: number } | { ok: false; count: number }> {
  if (limit <= 0) {
    const count = await getUsageCount(subjectKey, kind, period)
    return { ok: false, count }
  }

  if (!hasDatabase()) {
    const key = counterKey(subjectKey, kind, period)
    const current = memoryLimits().counters.get(key) ?? 0
    if (current >= limit) return { ok: false, count: current }
    const next = current + 1
    memoryLimits().counters.set(key, next)
    return { ok: true, count: next }
  }

  const db = await getSql()
  if (!db) return { ok: false, count: 0 }

  const inserted = await db`
    INSERT INTO ai_usage_counters (subject_key, kind, period, count, updated_at)
    VALUES (${subjectKey}, ${kind}, ${period}, 1, NOW())
    ON CONFLICT (subject_key, kind, period) DO NOTHING
    RETURNING count
  `
  if (inserted[0]) return { ok: true, count: Number(inserted[0].count) }

  const updated = await db`
    UPDATE ai_usage_counters
    SET count = count + 1, updated_at = NOW()
    WHERE subject_key = ${subjectKey}
      AND kind = ${kind}
      AND period = ${period}
      AND count < ${limit}
    RETURNING count
  `
  if (updated[0]) return { ok: true, count: Number(updated[0].count) }

  const count = await getUsageCount(subjectKey, kind, period)
  return { ok: false, count }
}

export async function refundUsage(subjectKey: string, kind: string, period: string): Promise<void> {
  if (!hasDatabase()) {
    const key = counterKey(subjectKey, kind, period)
    const current = memoryLimits().counters.get(key) ?? 0
    memoryLimits().counters.set(key, Math.max(0, current - 1))
    return
  }
  const db = await getSql()
  if (!db) return
  await db`
    UPDATE ai_usage_counters
    SET count = GREATEST(count - 1, 0), updated_at = NOW()
    WHERE subject_key = ${subjectKey} AND kind = ${kind} AND period = ${period}
  `
}

export async function acquireInflight(lockKey: string): Promise<boolean> {
  const now = Date.now()
  if (!hasDatabase()) {
    const existing = memoryLimits().inflight.get(lockKey)
    if (existing && now - existing < INFLIGHT_TTL_MS) return false
    memoryLimits().inflight.set(lockKey, now)
    return true
  }
  const db = await getSql()
  if (!db) return true
  await db`DELETE FROM ai_inflight WHERE created_at < NOW() - INTERVAL '90 seconds'`
  const rows = await db`
    INSERT INTO ai_inflight (lock_key, created_at)
    VALUES (${lockKey}, NOW())
    ON CONFLICT (lock_key) DO NOTHING
    RETURNING lock_key
  `
  return rows.length > 0
}

export async function releaseInflight(lockKey: string): Promise<void> {
  if (!hasDatabase()) {
    memoryLimits().inflight.delete(lockKey)
    return
  }
  const db = await getSql()
  if (!db) return
  await db`DELETE FROM ai_inflight WHERE lock_key = ${lockKey}`
}

export async function readIdempotentResponse<T>(idemKey: string): Promise<T | null> {
  if (!hasDatabase()) {
    const row = memoryLimits().idempotency.get(idemKey)
    if (!row) return null
    if (Date.now() - row.createdAt > IDEMPOTENCY_TTL_MS) {
      memoryLimits().idempotency.delete(idemKey)
      return null
    }
    return row.response as T
  }
  const db = await getSql()
  if (!db) return null
  await db`DELETE FROM ai_idempotency WHERE created_at < NOW() - INTERVAL '2 minutes'`
  const rows = await db`
    SELECT response FROM ai_idempotency WHERE idem_key = ${idemKey} LIMIT 1
  `
  return rows[0] ? (rows[0].response as T) : null
}

export async function writeIdempotentResponse(idemKey: string, response: unknown): Promise<void> {
  if (!hasDatabase()) {
    memoryLimits().idempotency.set(idemKey, { response, createdAt: Date.now() })
    return
  }
  const db = await getSql()
  if (!db) return
  await db`
    INSERT INTO ai_idempotency (idem_key, response, created_at)
    VALUES (${idemKey}, ${db.json(response as never)}, NOW())
    ON CONFLICT (idem_key) DO UPDATE SET response = EXCLUDED.response, created_at = NOW()
  `
}

export function resetMemoryLimits(): void {
  globalLimits.__dreamRealmLimits = {
    counters: new Map(),
    inflight: new Map(),
    idempotency: new Map(),
  }
}
