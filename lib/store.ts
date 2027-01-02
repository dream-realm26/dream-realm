import postgres from 'postgres'
import { asDay, dayFromTimestamp } from './dates'
import { createId } from './ids'
import { canonicalizeDreamResult } from './patterns'
import type { TesterCodeRecord, TesterGrant, TesterRedemptionRecord } from './tester'
import type { TestimonyRecord, TestimonyStatus } from './testimonies'
import { isDisplayNameChoice, isMatchRating, isTestimonyStatus } from './testimonies'
import type {
  DreamImagePurchase,
  DreamImageRecord,
  DreamImageSalesSummary,
  DreamRecord,
  JournalRecord,
  OneTimePass,
  Plan,
  UserRecord,
} from './types'

type MemoryDb = {
  users: UserRecord[]
  dreams: DreamRecord[]
  journal: JournalRecord[]
  images: DreamImageRecord[]
  oneTime: OneTimePass[]
  dreamImageCredits: Record<string, number>
  dreamImageEmailCredits: Record<string, number>
  dreamImagePurchases: DreamImagePurchase[]
  emailSendLog: Array<{ sentAt: string; success: boolean }>
  testerCodes: TesterCodeRecord[]
  testerRedemptions: TesterRedemptionRecord[]
  testimonies: TestimonyRecord[]
  passwordResetTokens: PasswordResetTokenRecord[]
  passwordResetAttempts: PasswordResetAttemptRecord[]
  testerCodeAttempts: TesterCodeAttemptRecord[]
}

type TesterCodeAttemptRecord = {
  id: string
  ipKey: string
  createdAt: string
}

type PasswordResetTokenRecord = {
  id: string
  userId: string
  tokenHash: string
  expiresAt: string
  usedAt: string | null
  createdAt: string
}

type PasswordResetAttemptRecord = {
  id: string
  emailKey: string
  ipKey: string
  createdAt: string
}

const globalStore = globalThis as typeof globalThis & { __dreamRealmDb?: MemoryDb }

function memory(): MemoryDb {
  if (!globalStore.__dreamRealmDb) {
    globalStore.__dreamRealmDb = {
      users: [],
      dreams: [],
      journal: [],
      images: [],
      oneTime: [],
      dreamImageCredits: {},
      dreamImageEmailCredits: {},
      dreamImagePurchases: [],
      emailSendLog: [],
      testerCodes: [],
      testerRedemptions: [],
      testimonies: [],
      passwordResetTokens: [],
      passwordResetAttempts: [],
      testerCodeAttempts: [],
    }
  }
  if (!globalStore.__dreamRealmDb.testimonies) globalStore.__dreamRealmDb.testimonies = []
  if (!globalStore.__dreamRealmDb.passwordResetTokens) globalStore.__dreamRealmDb.passwordResetTokens = []
  if (!globalStore.__dreamRealmDb.passwordResetAttempts) globalStore.__dreamRealmDb.passwordResetAttempts = []
  if (!globalStore.__dreamRealmDb.testerCodeAttempts) globalStore.__dreamRealmDb.testerCodeAttempts = []
  if (!globalStore.__dreamRealmDb.dreamImageCredits) globalStore.__dreamRealmDb.dreamImageCredits = {}
  if (!globalStore.__dreamRealmDb.dreamImagePurchases) globalStore.__dreamRealmDb.dreamImagePurchases = []
  if (!globalStore.__dreamRealmDb.dreamImageEmailCredits) globalStore.__dreamRealmDb.dreamImageEmailCredits = {}
  if (!globalStore.__dreamRealmDb.emailSendLog) globalStore.__dreamRealmDb.emailSendLog = []
  return globalStore.__dreamRealmDb
}

function databaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL
}

export function hasDatabase(): boolean {
  return Boolean(databaseUrl())
}

let sqlClient: ReturnType<typeof postgres> | null = null
let schemaReady: Promise<void> | null = null

function sql() {
  const url = databaseUrl()
  if (!url) throw new Error('DATABASE_URL is not set')
  if (!sqlClient) {
    const local = url.includes('localhost') || url.includes('127.0.0.1')
    sqlClient = postgres(url, { max: 1, ssl: local ? false : 'require' })
  }
  return sqlClient
}

export async function getSql() {
  if (!hasDatabase()) return null
  await ensureSchema()
  return sql()
}

async function ensureSchema() {
  if (!hasDatabase()) return
  if (!schemaReady) {
    schemaReady = (async () => {
      const db = sql()
      await db`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL DEFAULT '',
          password_hash TEXT NOT NULL,
          plan TEXT NOT NULL DEFAULT 'none',
          stripe_customer_id TEXT,
          stripe_subscription_id TEXT,
          marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
          marketing_opt_in_at TIMESTAMPTZ,
          unsubscribe_token TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE`
      await db`ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_opt_in_at TIMESTAMPTZ`
      await db`ALTER TABLE users ADD COLUMN IF NOT EXISTS unsubscribe_token TEXT`
      await db`ALTER TABLE users ADD COLUMN IF NOT EXISTS billing_interval TEXT`
      await db`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ`
      await db`ALTER TABLE users ADD COLUMN IF NOT EXISTS dream_image_credits INTEGER NOT NULL DEFAULT 0`
      const missingTokens = await db`SELECT id FROM users WHERE unsubscribe_token IS NULL OR unsubscribe_token = ''`
      for (const row of missingTokens) {
        await db`UPDATE users SET unsubscribe_token = ${createId('unsub_')} WHERE id = ${String(row.id)}`
      }
      await db`
        CREATE UNIQUE INDEX IF NOT EXISTS users_unsubscribe_token_idx
        ON users (unsubscribe_token)
        WHERE unsubscribe_token IS NOT NULL
      `
      await db`
        CREATE TABLE IF NOT EXISTS dreams (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          dream_text TEXT NOT NULL,
          tier TEXT NOT NULL,
          result JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`ALTER TABLE dreams ADD COLUMN IF NOT EXISTS dream_date DATE`
      await db`ALTER TABLE dreams ADD COLUMN IF NOT EXISTS unfold_note TEXT NOT NULL DEFAULT ''`
      await db`
        UPDATE dreams
        SET dream_date = (created_at AT TIME ZONE 'UTC')::date
        WHERE dream_date IS NULL
      `
      await db`
        CREATE TABLE IF NOT EXISTS journal_entries (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS mood TEXT NOT NULL DEFAULT ''`
      await db`ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS entry_date DATE`
      await db`ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ`
      await db`ALTER TABLE journal_entries ADD COLUMN IF NOT EXISTS dream_id TEXT`
      await db`
        CREATE INDEX IF NOT EXISTS journal_entries_user_dream_idx
        ON journal_entries (user_id, dream_id)
        WHERE dream_id IS NOT NULL
      `
      await db`
        UPDATE journal_entries
        SET entry_date = (created_at AT TIME ZONE 'UTC')::date
        WHERE entry_date IS NULL
      `
      await db`
        UPDATE journal_entries
        SET updated_at = created_at
        WHERE updated_at IS NULL
      `
      await db`
        CREATE TABLE IF NOT EXISTS reading_shares (
          token TEXT PRIMARY KEY,
          dream_id TEXT NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          revoked BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS dream_images (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          dream_id TEXT NOT NULL,
          image_data_url TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS one_time_passes (
          id TEXT PRIMARY KEY,
          stripe_session_id TEXT UNIQUE NOT NULL,
          used BOOLEAN NOT NULL DEFAULT FALSE,
          dream_image_credits INTEGER NOT NULL DEFAULT 0,
          dream_image_dream_hash TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`ALTER TABLE one_time_passes ADD COLUMN IF NOT EXISTS dream_image_credits INTEGER NOT NULL DEFAULT 0`
      await db`ALTER TABLE one_time_passes ADD COLUMN IF NOT EXISTS dream_image_dream_hash TEXT`
      await db`ALTER TABLE one_time_passes ADD COLUMN IF NOT EXISTS buyer_email TEXT`
      await db`
        CREATE TABLE IF NOT EXISTS dream_image_email_credits (
          email TEXT PRIMARY KEY,
          credits INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS dream_image_purchases (
          id TEXT PRIMARY KEY,
          stripe_session_id TEXT UNIQUE NOT NULL,
          user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
          one_time_session_id TEXT,
          pack_id TEXT NOT NULL,
          credits INTEGER NOT NULL,
          amount_cents INTEGER NOT NULL,
          credits_used INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`CREATE INDEX IF NOT EXISTS dream_image_purchases_user_id_idx ON dream_image_purchases (user_id)`
      await db`
        CREATE TABLE IF NOT EXISTS email_send_log (
          id TEXT PRIMARY KEY,
          sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          email_type TEXT NOT NULL,
          success BOOLEAN NOT NULL,
          recipient_hash TEXT
        )
      `
      await db`CREATE INDEX IF NOT EXISTS email_send_log_sent_at_idx ON email_send_log (sent_at)`
      await db`
        CREATE TABLE IF NOT EXISTS ai_call_log (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          kind TEXT NOT NULL,
          model TEXT NOT NULL,
          success BOOLEAN NOT NULL,
          input_tokens INTEGER,
          output_tokens INTEGER,
          estimated_usd NUMERIC NOT NULL DEFAULT 0
        )
      `
      await db`CREATE INDEX IF NOT EXISTS ai_call_log_created_at_idx ON ai_call_log (created_at)`
      await db`
        CREATE TABLE IF NOT EXISTS site_errors (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          kind TEXT NOT NULL,
          message TEXT NOT NULL
        )
      `
      await db`CREATE INDEX IF NOT EXISTS site_errors_created_at_idx ON site_errors (created_at)`
      await db`
        CREATE TABLE IF NOT EXISTS page_views (
          id TEXT PRIMARY KEY,
          viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          path TEXT NOT NULL,
          device TEXT NOT NULL
        )
      `
      await db`CREATE INDEX IF NOT EXISTS page_views_viewed_at_idx ON page_views (viewed_at)`
      await db`
        CREATE TABLE IF NOT EXISTS admin_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS billing_events (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          kind TEXT NOT NULL,
          detail TEXT
        )
      `
      await db`CREATE INDEX IF NOT EXISTS billing_events_created_at_idx ON billing_events (created_at)`
      await db`
        CREATE TABLE IF NOT EXISTS ai_usage_counters (
          subject_key TEXT NOT NULL,
          kind TEXT NOT NULL,
          period TEXT NOT NULL,
          count INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (subject_key, kind, period)
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS ai_inflight (
          lock_key TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS ai_idempotency (
          idem_key TEXT PRIMARY KEY,
          response JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS tester_codes (
          id TEXT PRIMARY KEY,
          code TEXT UNIQUE NOT NULL,
          label TEXT NOT NULL DEFAULT '',
          max_redemptions INTEGER NOT NULL DEFAULT 1,
          revoked BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`
        CREATE TABLE IF NOT EXISTS tester_redemptions (
          id TEXT PRIMARY KEY,
          code_id TEXT NOT NULL REFERENCES tester_codes(id) ON DELETE CASCADE,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          expires_at TIMESTAMPTZ NOT NULL,
          UNIQUE (code_id, user_id)
        )
      `
      await db`CREATE INDEX IF NOT EXISTS tester_redemptions_user_id_idx ON tester_redemptions (user_id)`
      await db`
        CREATE TABLE IF NOT EXISTS testimonies (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          dream_id TEXT NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
          display_name TEXT NOT NULL,
          display_choice TEXT NOT NULL,
          dream_text TEXT NOT NULL,
          interpretation_excerpt TEXT NOT NULL,
          what_happened TEXT NOT NULL,
          dream_date DATE NOT NULL,
          reading_date DATE NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          consent_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          reviewed_at TIMESTAMPTZ
        )
      `
      await db`CREATE INDEX IF NOT EXISTS testimonies_user_id_idx ON testimonies (user_id)`
      await db`CREATE INDEX IF NOT EXISTS testimonies_dream_id_idx ON testimonies (dream_id)`
      await db`CREATE INDEX IF NOT EXISTS testimonies_status_idx ON testimonies (status)`
      await db`ALTER TABLE testimonies ADD COLUMN IF NOT EXISTS match_rating SMALLINT`
      await db`
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          token_hash TEXT UNIQUE NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL,
          used_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`CREATE INDEX IF NOT EXISTS password_reset_tokens_user_id_idx ON password_reset_tokens (user_id)`
      await db`
        CREATE TABLE IF NOT EXISTS password_reset_attempts (
          id TEXT PRIMARY KEY,
          email_key TEXT NOT NULL,
          ip_key TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`CREATE INDEX IF NOT EXISTS password_reset_attempts_email_idx ON password_reset_attempts (email_key, created_at)`
      await db`CREATE INDEX IF NOT EXISTS password_reset_attempts_ip_idx ON password_reset_attempts (ip_key, created_at)`
      await db`
        CREATE TABLE IF NOT EXISTS tester_code_attempts (
          id TEXT PRIMARY KEY,
          ip_key TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await db`CREATE INDEX IF NOT EXISTS tester_code_attempts_ip_idx ON tester_code_attempts (ip_key, created_at)`
    })()
  }
  await schemaReady
}

function mapUser(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name ?? ''),
    passwordHash: String(row.password_hash),
    plan: (row.plan as Plan) || 'none',
    billingInterval: row.billing_interval === 'year' || row.billing_interval === 'month' ? row.billing_interval : null,
    stripeCustomerId: row.stripe_customer_id ? String(row.stripe_customer_id) : null,
    stripeSubscriptionId: row.stripe_subscription_id ? String(row.stripe_subscription_id) : null,
    marketingOptIn: Boolean(row.marketing_opt_in),
    marketingOptInAt: row.marketing_opt_in_at ? new Date(String(row.marketing_opt_in_at)).toISOString() : null,
    unsubscribeToken: row.unsubscribe_token ? String(row.unsubscribe_token) : '',
    passwordChangedAt: row.password_changed_at ? new Date(String(row.password_changed_at)).toISOString() : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}

export async function createUser(input: {
  email: string
  name: string
  passwordHash: string
  marketingOptIn?: boolean
}): Promise<UserRecord> {
  const marketingOptIn = Boolean(input.marketingOptIn)
  const user: UserRecord = {
    id: createId('usr_'),
    email: input.email.toLowerCase().trim(),
    name: input.name.trim(),
    passwordHash: input.passwordHash,
    plan: 'none',
    billingInterval: null,
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    marketingOptIn,
    marketingOptInAt: marketingOptIn ? new Date().toISOString() : null,
    unsubscribeToken: createId('unsub_'),
    passwordChangedAt: null,
    createdAt: new Date().toISOString(),
  }

  if (!hasDatabase()) {
    if (memory().users.some((u) => u.email === user.email)) {
      throw new Error('An account with that email already exists.')
    }
    memory().users.push(user)
    return user
  }

  await ensureSchema()
  try {
    await sql()`
      INSERT INTO users (
        id, email, name, password_hash, plan, marketing_opt_in, marketing_opt_in_at, unsubscribe_token, created_at
      )
      VALUES (
        ${user.id}, ${user.email}, ${user.name}, ${user.passwordHash}, ${user.plan},
        ${user.marketingOptIn}, ${user.marketingOptInAt}, ${user.unsubscribeToken}, ${user.createdAt}
      )
    `
  } catch {
    throw new Error('An account with that email already exists.')
  }
  return user
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const normalized = email.toLowerCase().trim()
  if (!hasDatabase()) {
    return memory().users.find((u) => u.email === normalized) ?? null
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM users WHERE email = ${normalized} LIMIT 1`
  return rows[0] ? mapUser(rows[0] as Record<string, unknown>) : null
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (!hasDatabase()) {
    return memory().users.find((u) => u.id === id) ?? null
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM users WHERE id = ${id} LIMIT 1`
  return rows[0] ? mapUser(rows[0] as Record<string, unknown>) : null
}

export async function updateUser(
  id: string,
  patch: Partial<Pick<UserRecord, 'name' | 'passwordHash' | 'plan' | 'billingInterval' | 'stripeCustomerId' | 'stripeSubscriptionId' | 'marketingOptIn' | 'marketingOptInAt' | 'unsubscribeToken' | 'passwordChangedAt'>>,
): Promise<UserRecord | null> {
  const current = await findUserById(id)
  if (!current) return null
  const next = { ...current, ...patch }

  if (!hasDatabase()) {
    memory().users = memory().users.map((u) => (u.id === id ? next : u))
    return next
  }

  await ensureSchema()
  await sql()`
    UPDATE users SET
      name = ${next.name},
      password_hash = ${next.passwordHash},
      plan = ${next.plan},
      billing_interval = ${next.billingInterval},
      stripe_customer_id = ${next.stripeCustomerId},
      stripe_subscription_id = ${next.stripeSubscriptionId},
      marketing_opt_in = ${next.marketingOptIn},
      marketing_opt_in_at = ${next.marketingOptInAt},
      unsubscribe_token = ${next.unsubscribeToken},
      password_changed_at = ${next.passwordChangedAt}
    WHERE id = ${id}
  `
  return next
}

export async function setMarketingOptIn(id: string, optedIn: boolean): Promise<UserRecord | null> {
  const current = await findUserById(id)
  if (!current) return null
  return updateUser(id, {
    marketingOptIn: optedIn,
    marketingOptInAt: optedIn ? new Date().toISOString() : current.marketingOptInAt,
  })
}

export async function findUserByUnsubscribeToken(token: string): Promise<UserRecord | null> {
  const normalized = token.trim()
  if (!normalized) return null
  if (!hasDatabase()) {
    return memory().users.find((u) => u.unsubscribeToken === normalized) ?? null
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM users WHERE unsubscribe_token = ${normalized} LIMIT 1`
  return rows[0] ? mapUser(rows[0] as Record<string, unknown>) : null
}

export async function listMarketingOptIns(): Promise<Array<{ email: string; name: string; optedInAt: string | null }>> {
  if (!hasDatabase()) {
    return memory().users
      .filter((u) => u.marketingOptIn)
      .map((u) => ({ email: u.email, name: u.name, optedInAt: u.marketingOptInAt }))
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT email, name, marketing_opt_in_at
    FROM users
    WHERE marketing_opt_in = TRUE
    ORDER BY marketing_opt_in_at DESC NULLS LAST, email ASC
  `
  return rows.map((row) => ({
    email: String(row.email),
    name: String(row.name ?? ''),
    optedInAt: row.marketing_opt_in_at ? new Date(String(row.marketing_opt_in_at)).toISOString() : null,
  }))
}

export async function deleteUser(id: string): Promise<void> {
  if (!hasDatabase()) {
    const db = memory()
    db.users = db.users.filter((u) => u.id !== id)
    db.dreams = db.dreams.filter((d) => d.userId !== id)
    db.journal = db.journal.filter((j) => j.userId !== id)
    db.images = db.images.filter((i) => i.userId !== id)
    db.testimonies = db.testimonies.filter((item) => item.userId !== id)
    db.passwordResetTokens = db.passwordResetTokens.filter((item) => item.userId !== id)
    return
  }
  await ensureSchema()
  await sql()`DELETE FROM users WHERE id = ${id}`
}

function mapDream(row: Record<string, unknown>): DreamRecord {
  const createdAt = new Date(String(row.created_at)).toISOString()
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    dreamText: String(row.dream_text),
    tier: row.tier as DreamRecord['tier'],
    result: canonicalizeDreamResult(row.result as DreamRecord['result']),
    dreamDate: asDay(row.dream_date, createdAt),
    unfoldNote: String(row.unfold_note ?? ''),
    createdAt,
  }
}

function mapJournal(row: Record<string, unknown>): JournalRecord {
  const createdAt = new Date(String(row.created_at)).toISOString()
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    body: String(row.body),
    mood: String(row.mood ?? ''),
    entryDate: asDay(row.entry_date, createdAt),
    dreamId: row.dream_id ? String(row.dream_id) : null,
    createdAt,
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : createdAt,
  }
}

function withJournalDefaults(entry: JournalRecord): JournalRecord {
  return { ...entry, dreamId: entry.dreamId ?? null }
}

function sortDreamsByDate(dreams: DreamRecord[]): DreamRecord[] {
  return [...dreams].sort((a, b) => {
    if (a.dreamDate !== b.dreamDate) return a.dreamDate < b.dreamDate ? 1 : -1
    return a.createdAt < b.createdAt ? 1 : -1
  })
}

function sortJournalByDate(entries: JournalRecord[]): JournalRecord[] {
  return [...entries].sort((a, b) => {
    if (a.entryDate !== b.entryDate) return a.entryDate < b.entryDate ? 1 : -1
    return a.createdAt < b.createdAt ? 1 : -1
  })
}

function withCanonicalSymbols(dream: DreamRecord): DreamRecord {
  return { ...dream, result: canonicalizeDreamResult(dream.result) }
}

export async function saveDream(dream: DreamRecord): Promise<DreamRecord> {
  const { ensureSynonymMapLoaded } = await import('./synonym-map')
  await ensureSynonymMapLoaded()
  const stored = withCanonicalSymbols(dream)
  if (!hasDatabase()) {
    memory().dreams.unshift(stored)
    return stored
  }
  await ensureSchema()
  await sql()`
    INSERT INTO dreams (id, user_id, title, dream_text, tier, result, dream_date, unfold_note, created_at)
    VALUES (${stored.id}, ${stored.userId}, ${stored.title}, ${stored.dreamText}, ${stored.tier}, ${sql().json(stored.result)}, ${stored.dreamDate}, ${stored.unfoldNote ?? ''}, ${stored.createdAt})
  `
  return stored
}

export async function listDreams(userId: string): Promise<DreamRecord[]> {
  const { ensureSynonymMapLoaded } = await import('./synonym-map')
  await ensureSynonymMapLoaded()
  if (!hasDatabase()) {
    return sortDreamsByDate(memory().dreams.filter((d) => d.userId === userId).map(withCanonicalSymbols))
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT * FROM dreams
    WHERE user_id = ${userId}
    ORDER BY dream_date DESC NULLS LAST, created_at DESC
  `
  return rows.map((row) => mapDream(row as Record<string, unknown>))
}

export async function deleteDream(userId: string, id: string): Promise<boolean> {
  const current = await getDream(userId, id)
  if (!current) return false
  if (!hasDatabase()) {
    memory().dreams = memory().dreams.filter((dream) => !(dream.userId === userId && dream.id === id))
    memory().images = memory().images.filter((image) => !(image.userId === userId && image.dreamId === id))
    memory().journal = memory().journal.map((entry) =>
      entry.userId === userId && entry.dreamId === id ? { ...entry, dreamId: null } : entry,
    )
    memory().testimonies = memory().testimonies.filter((item) => !(item.userId === userId && item.dreamId === id))
    return true
  }
  await ensureSchema()
  await sql()`UPDATE journal_entries SET dream_id = NULL WHERE user_id = ${userId} AND dream_id = ${id}`
  await sql()`DELETE FROM dream_images WHERE user_id = ${userId} AND dream_id = ${id}`
  const rows = await sql()`DELETE FROM dreams WHERE user_id = ${userId} AND id = ${id} RETURNING id`
  return rows.length > 0
}

export async function getDream(userId: string, id: string): Promise<DreamRecord | null> {
  const { ensureSynonymMapLoaded } = await import('./synonym-map')
  await ensureSynonymMapLoaded()
  if (!hasDatabase()) {
    const found = memory().dreams.find((d) => d.userId === userId && d.id === id)
    return found ? withCanonicalSymbols(found) : null
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM dreams WHERE user_id = ${userId} AND id = ${id} LIMIT 1`
  return rows[0] ? mapDream(rows[0] as Record<string, unknown>) : null
}

export async function updateDreamUnfoldNote(userId: string, id: string, unfoldNote: string): Promise<DreamRecord | null> {
  const current = await getDream(userId, id)
  if (!current) return null
  const next = { ...current, unfoldNote }
  if (!hasDatabase()) {
    memory().dreams = memory().dreams.map((dream) => (dream.id === id && dream.userId === userId ? next : dream))
    return next
  }
  await ensureSchema()
  await sql()`
    UPDATE dreams SET unfold_note = ${unfoldNote}
    WHERE id = ${id} AND user_id = ${userId}
  `
  return next
}

export type ReadingShare = {
  token: string
  dreamId: string
  userId: string
  revoked: boolean
  createdAt: string
}

const globalShares = globalThis as typeof globalThis & { __dreamRealmShares?: ReadingShare[] }

function memoryShares(): ReadingShare[] {
  if (!globalShares.__dreamRealmShares) globalShares.__dreamRealmShares = []
  return globalShares.__dreamRealmShares
}

export async function getActiveShareForDream(userId: string, dreamId: string): Promise<ReadingShare | null> {
  if (!hasDatabase()) {
    return memoryShares().find((share) => share.userId === userId && share.dreamId === dreamId && !share.revoked) ?? null
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT * FROM reading_shares
    WHERE user_id = ${userId} AND dream_id = ${dreamId} AND revoked = FALSE
    ORDER BY created_at DESC
    LIMIT 1
  `
  const row = rows[0]
  if (!row) return null
  return {
    token: String(row.token),
    dreamId: String(row.dream_id),
    userId: String(row.user_id),
    revoked: Boolean(row.revoked),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}

export async function createReadingShare(userId: string, dreamId: string, token: string): Promise<ReadingShare> {
  const existing = await getActiveShareForDream(userId, dreamId)
  if (existing) return existing
  const share: ReadingShare = {
    token,
    dreamId,
    userId,
    revoked: false,
    createdAt: new Date().toISOString(),
  }
  if (!hasDatabase()) {
    memoryShares().unshift(share)
    return share
  }
  await ensureSchema()
  await sql()`
    INSERT INTO reading_shares (token, dream_id, user_id, revoked, created_at)
    VALUES (${share.token}, ${share.dreamId}, ${share.userId}, FALSE, ${share.createdAt})
  `
  return share
}

export async function revokeReadingShare(userId: string, dreamId: string): Promise<void> {
  if (!hasDatabase()) {
    globalShares.__dreamRealmShares = memoryShares().map((share) =>
      share.userId === userId && share.dreamId === dreamId ? { ...share, revoked: true } : share,
    )
    return
  }
  await ensureSchema()
  await sql()`
    UPDATE reading_shares SET revoked = TRUE
    WHERE user_id = ${userId} AND dream_id = ${dreamId} AND revoked = FALSE
  `
}

export async function getSharedDream(token: string): Promise<DreamRecord | null> {
  if (!token) return null
  if (!hasDatabase()) {
    const share = memoryShares().find((item) => item.token === token && !item.revoked)
    if (!share) return null
    return memory().dreams.find((dream) => dream.id === share.dreamId) ?? null
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT d.* FROM reading_shares s
    JOIN dreams d ON d.id = s.dream_id
    WHERE s.token = ${token} AND s.revoked = FALSE
    LIMIT 1
  `
  return rows[0] ? mapDream(rows[0] as Record<string, unknown>) : null
}

export async function updateDreamDate(userId: string, id: string, dreamDate: string): Promise<DreamRecord | null> {
  const current = await getDream(userId, id)
  if (!current) return null
  const next = { ...current, dreamDate }
  if (!hasDatabase()) {
    memory().dreams = memory().dreams.map((dream) => (dream.id === id && dream.userId === userId ? next : dream))
    return next
  }
  await ensureSchema()
  await sql()`
    UPDATE dreams SET dream_date = ${dreamDate}
    WHERE id = ${id} AND user_id = ${userId}
  `
  return next
}

export async function saveJournal(entry: JournalRecord): Promise<JournalRecord> {
  const stored = withJournalDefaults(entry)
  if (!hasDatabase()) {
    memory().journal.unshift(stored)
    return stored
  }
  await ensureSchema()
  await sql()`
    INSERT INTO journal_entries (id, user_id, title, body, mood, entry_date, dream_id, created_at, updated_at)
    VALUES (${stored.id}, ${stored.userId}, ${stored.title}, ${stored.body}, ${stored.mood}, ${stored.entryDate}, ${stored.dreamId}, ${stored.createdAt}, ${stored.updatedAt})
  `
  return stored
}

export async function listJournal(userId: string): Promise<JournalRecord[]> {
  if (!hasDatabase()) {
    return sortJournalByDate(memory().journal.filter((j) => j.userId === userId).map(withJournalDefaults))
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT * FROM journal_entries
    WHERE user_id = ${userId}
    ORDER BY entry_date DESC NULLS LAST, created_at DESC
  `
  return rows.map((row) => mapJournal(row as Record<string, unknown>))
}

export async function getJournal(userId: string, id: string): Promise<JournalRecord | null> {
  if (!hasDatabase()) {
    const found = memory().journal.find((entry) => entry.userId === userId && entry.id === id)
    return found ? withJournalDefaults(found) : null
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM journal_entries WHERE user_id = ${userId} AND id = ${id} LIMIT 1`
  return rows[0] ? mapJournal(rows[0] as Record<string, unknown>) : null
}

export async function getJournalByDreamId(userId: string, dreamId: string): Promise<JournalRecord | null> {
  if (!dreamId) return null
  if (!hasDatabase()) {
    const found = memory().journal.find((entry) => entry.userId === userId && entry.dreamId === dreamId)
    return found ? withJournalDefaults(found) : null
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT * FROM journal_entries
    WHERE user_id = ${userId} AND dream_id = ${dreamId}
    ORDER BY updated_at DESC NULLS LAST, created_at DESC
    LIMIT 1
  `
  return rows[0] ? mapJournal(rows[0] as Record<string, unknown>) : null
}

export async function updateJournal(
  userId: string,
  id: string,
  patch: Partial<Pick<JournalRecord, 'title' | 'body' | 'mood' | 'entryDate'>>,
): Promise<JournalRecord | null> {
  const current = await getJournal(userId, id)
  if (!current) return null
  const next: JournalRecord = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  }
  if (!hasDatabase()) {
    memory().journal = memory().journal.map((entry) => (entry.id === id && entry.userId === userId ? next : entry))
    return next
  }
  await ensureSchema()
  await sql()`
    UPDATE journal_entries SET
      title = ${next.title},
      body = ${next.body},
      mood = ${next.mood},
      entry_date = ${next.entryDate},
      updated_at = ${next.updatedAt}
    WHERE id = ${id} AND user_id = ${userId}
  `
  return next
}

export async function deleteJournal(userId: string, id: string): Promise<boolean> {
  const current = await getJournal(userId, id)
  if (!current) return false
  if (!hasDatabase()) {
    memory().journal = memory().journal.filter((entry) => !(entry.id === id && entry.userId === userId))
    return true
  }
  await ensureSchema()
  await sql()`DELETE FROM journal_entries WHERE id = ${id} AND user_id = ${userId}`
  return true
}

export async function saveDreamImage(image: DreamImageRecord): Promise<DreamImageRecord> {
  if (!hasDatabase()) {
    memory().images.unshift(image)
    return image
  }
  await ensureSchema()
  await sql()`
    INSERT INTO dream_images (id, user_id, dream_id, image_data_url, created_at)
    VALUES (${image.id}, ${image.userId}, ${image.dreamId}, ${image.imageDataUrl}, ${image.createdAt})
  `
  return image
}

export async function listDreamImages(userId: string, dreamId?: string): Promise<DreamImageRecord[]> {
  if (!hasDatabase()) {
    return memory().images.filter((i) => i.userId === userId && (!dreamId || i.dreamId === dreamId))
  }
  await ensureSchema()
  const rows = dreamId
    ? await sql()`SELECT * FROM dream_images WHERE user_id = ${userId} AND dream_id = ${dreamId} ORDER BY created_at DESC`
    : await sql()`SELECT * FROM dream_images WHERE user_id = ${userId} ORDER BY created_at DESC`
  return rows.map((row) => ({
    id: String(row.id),
    userId: String(row.user_id),
    dreamId: String(row.dream_id),
    imageDataUrl: String(row.image_data_url),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }))
}

export function monthStartUtc(now = new Date()): Date {
  const start = new Date(now)
  start.setUTCDate(1)
  start.setUTCHours(0, 0, 0, 0)
  return start
}

export async function countDreamImagesThisMonth(userId: string): Promise<number> {
  const start = monthStartUtc()
  const images = await listDreamImages(userId)
  return images.filter((img) => new Date(img.createdAt) >= start).length
}

export async function countDreamsThisMonth(userId: string, tier?: DreamRecord['tier']): Promise<number> {
  const start = monthStartUtc()
  const dreams = await listDreams(userId)
  return dreams.filter((dream) => new Date(dream.createdAt) >= start && (!tier || dream.tier === tier)).length
}

export async function saveOneTimePass(pass: OneTimePass): Promise<OneTimePass> {
  if (!hasDatabase()) {
    const existing = memory().oneTime.find((p) => p.stripeSessionId === pass.stripeSessionId)
    if (existing) return existing
    memory().oneTime.push({
      ...pass,
      dreamImageCredits: pass.dreamImageCredits ?? 0,
      dreamImageDreamHash: pass.dreamImageDreamHash ?? null,
      buyerEmail: pass.buyerEmail ?? null,
    })
    return pass
  }
  await ensureSchema()
  await sql()`
    INSERT INTO one_time_passes (id, stripe_session_id, used, created_at)
    VALUES (${pass.id}, ${pass.stripeSessionId}, ${pass.used}, ${pass.createdAt})
    ON CONFLICT (stripe_session_id) DO NOTHING
  `
  return pass
}

export async function getOneTimePassBySession(sessionId: string): Promise<OneTimePass | null> {
  if (!hasDatabase()) {
    const pass = memory().oneTime.find((p) => p.stripeSessionId === sessionId)
    if (!pass) return null
    return {
      ...pass,
      dreamImageCredits: pass.dreamImageCredits ?? 0,
      dreamImageDreamHash: pass.dreamImageDreamHash ?? null,
      buyerEmail: pass.buyerEmail ?? null,
    }
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM one_time_passes WHERE stripe_session_id = ${sessionId} LIMIT 1`
  const row = rows[0]
  if (!row) return null
  return mapOneTimePass(row as Record<string, unknown>)
}

function mapOneTimePass(row: Record<string, unknown>): OneTimePass {
  return {
    id: String(row.id),
    stripeSessionId: String(row.stripe_session_id),
    used: Boolean(row.used),
    dreamImageCredits: Number(row.dream_image_credits ?? 0),
    dreamImageDreamHash: row.dream_image_dream_hash ? String(row.dream_image_dream_hash) : null,
    buyerEmail: row.buyer_email ? String(row.buyer_email) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}

export async function markOneTimePassUsed(sessionId: string): Promise<void> {
  if (!hasDatabase()) {
    memory().oneTime = memory().oneTime.map((p) =>
      p.stripeSessionId === sessionId ? { ...p, used: true } : p,
    )
    return
  }
  await ensureSchema()
  await sql()`UPDATE one_time_passes SET used = TRUE WHERE stripe_session_id = ${sessionId}`
}

export async function claimOneTimePass(sessionId: string): Promise<boolean> {
  if (!hasDatabase()) {
    const pass = memory().oneTime.find((p) => p.stripeSessionId === sessionId)
    if (!pass || pass.used) return false
    pass.used = true
    return true
  }
  await ensureSchema()
  const rows = await sql()`
    UPDATE one_time_passes
    SET used = TRUE
    WHERE stripe_session_id = ${sessionId} AND used = FALSE
    RETURNING id
  `
  return rows.length > 0
}

export async function releaseOneTimePass(sessionId: string): Promise<void> {
  if (!hasDatabase()) {
    memory().oneTime = memory().oneTime.map((p) =>
      p.stripeSessionId === sessionId ? { ...p, used: false } : p,
    )
    return
  }
  await ensureSchema()
  await sql()`UPDATE one_time_passes SET used = FALSE WHERE stripe_session_id = ${sessionId}`
}

export async function findUserByStripeCustomer(customerId: string): Promise<UserRecord | null> {
  if (!hasDatabase()) {
    return memory().users.find((u) => u.stripeCustomerId === customerId) ?? null
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM users WHERE stripe_customer_id = ${customerId} LIMIT 1`
  return rows[0] ? mapUser(rows[0] as Record<string, unknown>) : null
}

function mapTesterCode(row: Record<string, unknown>): TesterCodeRecord {
  return {
    id: String(row.id),
    code: String(row.code),
    label: String(row.label ?? ''),
    maxRedemptions: Number(row.max_redemptions ?? 1),
    revoked: Boolean(row.revoked),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}

export async function createTesterCode(input: {
  id: string
  code: string
  label: string
  maxRedemptions: number
}): Promise<TesterCodeRecord> {
  const record: TesterCodeRecord = {
    id: input.id,
    code: input.code,
    label: input.label,
    maxRedemptions: input.maxRedemptions,
    revoked: false,
    createdAt: new Date().toISOString(),
  }
  if (!hasDatabase()) {
    memory().testerCodes.unshift(record)
    return record
  }
  await ensureSchema()
  await sql()`
    INSERT INTO tester_codes (id, code, label, max_redemptions, revoked, created_at)
    VALUES (${record.id}, ${record.code}, ${record.label}, ${record.maxRedemptions}, FALSE, ${record.createdAt})
  `
  return record
}

export async function listTesterCodes(): Promise<Array<TesterCodeRecord & { redemptions: TesterRedemptionRecord[] }>> {
  if (!hasDatabase()) {
    return memory().testerCodes.map((code) => ({
      ...code,
      redemptions: memory().testerRedemptions.filter((item) => item.codeId === code.id),
    }))
  }
  await ensureSchema()
  const codes = await sql()`SELECT * FROM tester_codes ORDER BY created_at DESC`
  const redemptions = await sql()`
    SELECT r.*, u.email
    FROM tester_redemptions r
    JOIN users u ON u.id = r.user_id
    ORDER BY r.redeemed_at DESC
  `
  return codes.map((row) => {
    const code = mapTesterCode(row as Record<string, unknown>)
    return {
      ...code,
      redemptions: redemptions
        .filter((item) => String(item.code_id) === code.id)
        .map((item) => ({
          id: String(item.id),
          codeId: String(item.code_id),
          userId: String(item.user_id),
          email: String(item.email),
          redeemedAt: new Date(String(item.redeemed_at)).toISOString(),
          expiresAt: new Date(String(item.expires_at)).toISOString(),
        })),
    }
  })
}

export async function revokeTesterCode(id: string): Promise<boolean> {
  if (!hasDatabase()) {
    const code = memory().testerCodes.find((item) => item.id === id)
    if (!code) return false
    code.revoked = true
    return true
  }
  await ensureSchema()
  const rows = await sql()`UPDATE tester_codes SET revoked = TRUE WHERE id = ${id} RETURNING id`
  return rows.length > 0
}

export async function getActiveTesterGrant(userId: string, now = new Date()): Promise<TesterGrant | null> {
  if (!hasDatabase()) {
    const active = memory()
      .testerRedemptions.filter((item) => item.userId === userId && new Date(item.expiresAt).getTime() > now.getTime())
      .map((item) => {
        const code = memory().testerCodes.find((entry) => entry.id === item.codeId)
        return code && !code.revoked ? { code: code.code, expiresAt: item.expiresAt } : null
      })
      .filter((item): item is TesterGrant => Boolean(item))
      .sort((a, b) => (a.expiresAt < b.expiresAt ? 1 : -1))
    return active[0] ?? null
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT c.code, r.expires_at
    FROM tester_redemptions r
    JOIN tester_codes c ON c.id = r.code_id
    WHERE r.user_id = ${userId}
      AND c.revoked = FALSE
      AND r.expires_at > ${now.toISOString()}
    ORDER BY r.expires_at DESC
    LIMIT 1
  `
  if (!rows[0]) return null
  return {
    code: String(rows[0].code),
    expiresAt: new Date(String(rows[0].expires_at)).toISOString(),
  }
}

export async function inspectTesterCode(code: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const normalized = code.trim().toUpperCase()
  if (!hasDatabase()) {
    const record = memory().testerCodes.find((item) => item.code === normalized)
    if (!record || record.revoked) return { ok: false, error: 'That tester code is not valid.' }
    const used = memory().testerRedemptions.filter((item) => item.codeId === record.id).length
    if (used >= record.maxRedemptions) return { ok: false, error: 'That tester code has no redemptions left.' }
    return { ok: true }
  }
  await ensureSchema()
  const codes = await sql()`SELECT * FROM tester_codes WHERE code = ${normalized} LIMIT 1`
  const record = codes[0] ? mapTesterCode(codes[0] as Record<string, unknown>) : null
  if (!record || record.revoked) return { ok: false, error: 'That tester code is not valid.' }
  const counts = await sql()`SELECT COUNT(*)::int AS count FROM tester_redemptions WHERE code_id = ${record.id}`
  if (Number(counts[0]?.count ?? 0) >= record.maxRedemptions) {
    return { ok: false, error: 'That tester code has no redemptions left.' }
  }
  return { ok: true }
}

export async function recordTesterCodeAttempt(input: { id: string; ipKey: string; createdAt: string }): Promise<void> {
  if (!hasDatabase()) {
    memory().testerCodeAttempts.push(input)
    return
  }
  await ensureSchema()
  await sql()`
    INSERT INTO tester_code_attempts (id, ip_key, created_at)
    VALUES (${input.id}, ${input.ipKey}, ${input.createdAt})
  `
}

export async function countTesterCodeAttempts(ipKey: string, since: string): Promise<number> {
  if (!hasDatabase()) {
    return memory().testerCodeAttempts.filter((item) => item.ipKey === ipKey && item.createdAt > since).length
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT COUNT(*)::int AS count
    FROM tester_code_attempts
    WHERE ip_key = ${ipKey} AND created_at > ${since}
  `
  return Number(rows[0]?.count ?? 0)
}

export async function redeemTesterCode(input: {
  userId: string
  email: string
  code: string
  redemptionId: string
  now?: Date
}): Promise<{ ok: true; expiresAt: string } | { ok: false; error: string }> {
  const now = input.now ?? new Date()
  const normalized = input.code.trim().toUpperCase()
  const active = await getActiveTesterGrant(input.userId, now)
  if (active) return { ok: false, error: 'This account already has tester access.' }

  if (!hasDatabase()) {
    const code = memory().testerCodes.find((item) => item.code === normalized)
    if (!code || code.revoked) return { ok: false, error: 'That tester code is not valid.' }
    if (memory().testerRedemptions.some((item) => item.codeId === code.id && item.userId === input.userId)) {
      return { ok: false, error: 'This account has already redeemed that code.' }
    }
    const used = memory().testerRedemptions.filter((item) => item.codeId === code.id).length
    if (used >= code.maxRedemptions) return { ok: false, error: 'That tester code has no redemptions left.' }
    const expiresAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString()
    memory().testerRedemptions.unshift({
      id: input.redemptionId,
      codeId: code.id,
      userId: input.userId,
      email: input.email,
      redeemedAt: now.toISOString(),
      expiresAt,
    })
    return { ok: true, expiresAt }
  }

  await ensureSchema()
  const codes = await sql()`SELECT * FROM tester_codes WHERE code = ${normalized} LIMIT 1`
  const code = codes[0] ? mapTesterCode(codes[0] as Record<string, unknown>) : null
  if (!code || code.revoked) return { ok: false, error: 'That tester code is not valid.' }

  const prior = await sql()`
    SELECT id FROM tester_redemptions WHERE code_id = ${code.id} AND user_id = ${input.userId} LIMIT 1
  `
  if (prior.length > 0) return { ok: false, error: 'This account has already redeemed that code.' }

  const counts = await sql()`SELECT COUNT(*)::int AS count FROM tester_redemptions WHERE code_id = ${code.id}`
  if (Number(counts[0]?.count ?? 0) >= code.maxRedemptions) {
    return { ok: false, error: 'That tester code has no redemptions left.' }
  }

  const expiresAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString()
  try {
    await sql()`
      INSERT INTO tester_redemptions (id, code_id, user_id, redeemed_at, expires_at)
      VALUES (${input.redemptionId}, ${code.id}, ${input.userId}, ${now.toISOString()}, ${expiresAt})
    `
  } catch {
    return { ok: false, error: 'This account has already redeemed that code.' }
  }
  return { ok: true, expiresAt }
}

function mapTestimony(row: Record<string, unknown>): TestimonyRecord {
  const createdAt = new Date(String(row.created_at)).toISOString()
  const displayChoice = isDisplayNameChoice(row.display_choice) ? row.display_choice : 'anonymous'
  const status = isTestimonyStatus(row.status) ? row.status : 'pending'
  return {
    id: String(row.id),
    userId: String(row.user_id),
    dreamId: String(row.dream_id),
    displayName: String(row.display_name),
    displayChoice,
    dreamText: String(row.dream_text),
    interpretationExcerpt: String(row.interpretation_excerpt),
    whatHappened: String(row.what_happened),
    matchRating: isMatchRating(Number(row.match_rating)) ? (Number(row.match_rating) as TestimonyRecord['matchRating']) : null,
    dreamDate: asDay(row.dream_date, createdAt),
    readingDate: asDay(row.reading_date, createdAt),
    status,
    consentAt: new Date(String(row.consent_at)).toISOString(),
    createdAt,
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : createdAt,
    reviewedAt: row.reviewed_at ? new Date(String(row.reviewed_at)).toISOString() : null,
  }
}

function isOpenTestimony(status: TestimonyStatus): boolean {
  return status === 'pending' || status === 'approved'
}

export async function getOpenTestimonyForDream(userId: string, dreamId: string): Promise<TestimonyRecord | null> {
  if (!hasDatabase()) {
    return (
      memory().testimonies.find(
        (item) => item.userId === userId && item.dreamId === dreamId && isOpenTestimony(item.status),
      ) ?? null
    )
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT * FROM testimonies
    WHERE user_id = ${userId} AND dream_id = ${dreamId} AND status IN ('pending', 'approved')
    ORDER BY created_at DESC
    LIMIT 1
  `
  return rows[0] ? mapTestimony(rows[0] as Record<string, unknown>) : null
}

export async function getTestimonyById(id: string): Promise<TestimonyRecord | null> {
  if (!hasDatabase()) {
    return memory().testimonies.find((item) => item.id === id) ?? null
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM testimonies WHERE id = ${id} LIMIT 1`
  return rows[0] ? mapTestimony(rows[0] as Record<string, unknown>) : null
}

export async function createTestimony(record: TestimonyRecord): Promise<TestimonyRecord> {
  if (!hasDatabase()) {
    memory().testimonies.unshift(record)
    return record
  }
  await ensureSchema()
  await sql()`
    INSERT INTO testimonies (
      id, user_id, dream_id, display_name, display_choice, dream_text, interpretation_excerpt,
      what_happened, match_rating, dream_date, reading_date, status, consent_at, created_at, updated_at, reviewed_at
    )
    VALUES (
      ${record.id}, ${record.userId}, ${record.dreamId}, ${record.displayName}, ${record.displayChoice},
      ${record.dreamText}, ${record.interpretationExcerpt}, ${record.whatHappened}, ${record.matchRating}, ${record.dreamDate},
      ${record.readingDate}, ${record.status}, ${record.consentAt}, ${record.createdAt}, ${record.updatedAt},
      ${record.reviewedAt}
    )
  `
  return record
}

export async function withdrawTestimony(userId: string, dreamId: string): Promise<TestimonyRecord | null> {
  const current = await getOpenTestimonyForDream(userId, dreamId)
  if (!current) return null
  const next: TestimonyRecord = {
    ...current,
    status: 'withdrawn',
    updatedAt: new Date().toISOString(),
  }
  if (!hasDatabase()) {
    memory().testimonies = memory().testimonies.map((item) => (item.id === current.id ? next : item))
    return next
  }
  await ensureSchema()
  await sql()`
    UPDATE testimonies
    SET status = 'withdrawn', updated_at = ${next.updatedAt}
    WHERE id = ${current.id} AND user_id = ${userId}
  `
  return next
}

export async function listTestimonies(): Promise<TestimonyRecord[]> {
  if (!hasDatabase()) {
    return [...memory().testimonies].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }
  await ensureSchema()
  const rows = await sql()`SELECT * FROM testimonies ORDER BY created_at DESC`
  return rows.map((row) => mapTestimony(row as Record<string, unknown>))
}

export async function listTestimoniesForUser(userId: string): Promise<TestimonyRecord[]> {
  if (!hasDatabase()) {
    return memory()
      .testimonies.filter((item) => item.userId === userId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT * FROM testimonies
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `
  return rows.map((row) => mapTestimony(row as Record<string, unknown>))
}

export async function listApprovedTestimonies(): Promise<TestimonyRecord[]> {
  if (!hasDatabase()) {
    return memory()
      .testimonies.filter((item) => item.status === 'approved')
      .sort((a, b) => {
        const aTime = a.reviewedAt ?? a.createdAt
        const bTime = b.reviewedAt ?? b.createdAt
        return aTime < bTime ? 1 : -1
      })
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT * FROM testimonies
    WHERE status = 'approved'
    ORDER BY reviewed_at DESC NULLS LAST, created_at DESC
  `
  return rows.map((row) => mapTestimony(row as Record<string, unknown>))
}

export async function setTestimonyStatus(
  id: string,
  status: Extract<TestimonyStatus, 'approved' | 'rejected' | 'unpublished'>,
): Promise<TestimonyRecord | null> {
  const current = await getTestimonyById(id)
  if (!current) return null
  const now = new Date().toISOString()
  const next: TestimonyRecord = {
    ...current,
    status,
    updatedAt: now,
    reviewedAt: now,
  }
  if (!hasDatabase()) {
    memory().testimonies = memory().testimonies.map((item) => (item.id === id ? next : item))
    return next
  }
  await ensureSchema()
  await sql()`
    UPDATE testimonies
    SET status = ${status}, updated_at = ${now}, reviewed_at = ${now}
    WHERE id = ${id}
  `
  return next
}

export async function replacePasswordResetToken(input: {
  id: string
  userId: string
  tokenHash: string
  expiresAt: string
  createdAt: string
}): Promise<void> {
  if (!hasDatabase()) {
    const db = memory()
    db.passwordResetTokens = db.passwordResetTokens.map((item) =>
      item.userId === input.userId && !item.usedAt ? { ...item, usedAt: input.createdAt } : item,
    )
    db.passwordResetTokens.push({ ...input, usedAt: null })
    return
  }
  await ensureSchema()
  await sql()`
    UPDATE password_reset_tokens
    SET used_at = ${input.createdAt}
    WHERE user_id = ${input.userId} AND used_at IS NULL
  `
  await sql()`
    INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
    VALUES (${input.id}, ${input.userId}, ${input.tokenHash}, ${input.expiresAt}, ${input.createdAt})
  `
}

export async function consumePasswordResetToken(tokenHash: string, nowIso: string): Promise<string | null> {
  if (!hasDatabase()) {
    const row = memory().passwordResetTokens.find(
      (item) => item.tokenHash === tokenHash && !item.usedAt && item.expiresAt > nowIso,
    )
    if (!row) return null
    row.usedAt = nowIso
    return row.userId
  }
  await ensureSchema()
  const rows = await sql()`
    UPDATE password_reset_tokens
    SET used_at = ${nowIso}
    WHERE token_hash = ${tokenHash}
      AND used_at IS NULL
      AND expires_at > ${nowIso}
    RETURNING user_id
  `
  return rows[0] ? String(rows[0].user_id) : null
}

export async function recordPasswordResetAttempt(input: {
  id: string
  emailKey: string
  ipKey: string
  createdAt: string
}): Promise<void> {
  if (!hasDatabase()) {
    memory().passwordResetAttempts.push(input)
    return
  }
  await ensureSchema()
  await sql()`
    INSERT INTO password_reset_attempts (id, email_key, ip_key, created_at)
    VALUES (${input.id}, ${input.emailKey}, ${input.ipKey}, ${input.createdAt})
  `
}

export async function countPasswordResetAttempts(input: {
  emailKey?: string
  ipKey?: string
  since: string
}): Promise<number> {
  if (!hasDatabase()) {
    return memory().passwordResetAttempts.filter((item) => {
      if (item.createdAt <= input.since) return false
      if (input.emailKey && item.emailKey !== input.emailKey) return false
      if (input.ipKey && item.ipKey !== input.ipKey) return false
      return true
    }).length
  }
  await ensureSchema()
  if (input.emailKey) {
    const rows = await sql()`
      SELECT COUNT(*)::int AS count
      FROM password_reset_attempts
      WHERE email_key = ${input.emailKey} AND created_at > ${input.since}
    `
    return Number(rows[0]?.count ?? 0)
  }
  const rows = await sql()`
    SELECT COUNT(*)::int AS count
    FROM password_reset_attempts
    WHERE ip_key = ${input.ipKey ?? ''} AND created_at > ${input.since}
  `
  return Number(rows[0]?.count ?? 0)
}

export function readingDay(dream: DreamRecord): string {
  return dayFromTimestamp(dream.createdAt)
}

export async function getDreamImageCredits(userId: string): Promise<number> {
  if (!hasDatabase()) return memory().dreamImageCredits[userId] ?? 0
  await ensureSchema()
  const rows = await sql()`SELECT dream_image_credits FROM users WHERE id = ${userId} LIMIT 1`
  return Number(rows[0]?.dream_image_credits ?? 0)
}

export async function spendDreamImageCredit(userId: string): Promise<number | null> {
  if (!hasDatabase()) {
    const current = memory().dreamImageCredits[userId] ?? 0
    if (current < 1) return null
    memory().dreamImageCredits[userId] = current - 1
    return current - 1
  }
  await ensureSchema()
  const rows = await sql()`
    UPDATE users
    SET dream_image_credits = dream_image_credits - 1
    WHERE id = ${userId} AND dream_image_credits > 0
    RETURNING dream_image_credits
  `
  if (!rows[0]) return null
  return Number(rows[0].dream_image_credits)
}

export async function refundDreamImageCredit(userId: string): Promise<void> {
  if (!hasDatabase()) {
    memory().dreamImageCredits[userId] = (memory().dreamImageCredits[userId] ?? 0) + 1
    return
  }
  await ensureSchema()
  await sql()`
    UPDATE users
    SET dream_image_credits = dream_image_credits + 1
    WHERE id = ${userId}
  `
}

export async function spendOneTimeDreamImageCredit(sessionId: string, dreamHash: string): Promise<number | null> {
  if (!hasDatabase()) {
    const pass = memory().oneTime.find((item) => item.stripeSessionId === sessionId)
    if (!pass || pass.dreamImageCredits < 1) return null
    if (pass.dreamImageDreamHash && pass.dreamImageDreamHash !== dreamHash) return null
    pass.dreamImageDreamHash = dreamHash
    pass.dreamImageCredits -= 1
    return pass.dreamImageCredits
  }
  await ensureSchema()
  const rows = await sql()`
    UPDATE one_time_passes
    SET dream_image_credits = dream_image_credits - 1,
        dream_image_dream_hash = ${dreamHash}
    WHERE stripe_session_id = ${sessionId}
      AND dream_image_credits > 0
      AND (dream_image_dream_hash IS NULL OR dream_image_dream_hash = ${dreamHash})
    RETURNING dream_image_credits
  `
  if (!rows[0]) return null
  return Number(rows[0].dream_image_credits)
}

export async function refundOneTimeDreamImageCredit(sessionId: string): Promise<void> {
  if (!hasDatabase()) {
    const pass = memory().oneTime.find((item) => item.stripeSessionId === sessionId)
    if (pass) pass.dreamImageCredits += 1
    return
  }
  await ensureSchema()
  await sql()`
    UPDATE one_time_passes
    SET dream_image_credits = dream_image_credits + 1
    WHERE stripe_session_id = ${sessionId}
  `
}

export async function recordDreamImagePurchase(input: {
  id: string
  stripeSessionId: string
  userId: string | null
  oneTimeSessionId: string | null
  packId: string
  credits: number
  amountCents: number
}): Promise<boolean> {
  if (!hasDatabase()) {
    if (memory().dreamImagePurchases.some((item) => item.stripeSessionId === input.stripeSessionId)) return false
    memory().dreamImagePurchases.push({
      ...input,
      creditsUsed: 0,
      createdAt: new Date().toISOString(),
    })
    if (input.userId) {
      memory().dreamImageCredits[input.userId] = (memory().dreamImageCredits[input.userId] ?? 0) + input.credits
    }
    if (input.oneTimeSessionId) {
      const pass = memory().oneTime.find((item) => item.stripeSessionId === input.oneTimeSessionId)
      if (pass) pass.dreamImageCredits += input.credits
    }
    return true
  }
  await ensureSchema()
  const inserted = await sql()`
    INSERT INTO dream_image_purchases (
      id, stripe_session_id, user_id, one_time_session_id, pack_id, credits, amount_cents, credits_used, created_at
    )
    VALUES (
      ${input.id}, ${input.stripeSessionId}, ${input.userId}, ${input.oneTimeSessionId},
      ${input.packId}, ${input.credits}, ${input.amountCents}, 0, NOW()
    )
    ON CONFLICT (stripe_session_id) DO NOTHING
    RETURNING id
  `
  if (!inserted[0]) return false
  if (input.userId) {
    await sql()`
      UPDATE users
      SET dream_image_credits = dream_image_credits + ${input.credits}
      WHERE id = ${input.userId}
    `
  }
  if (input.oneTimeSessionId) {
    await sql()`
      UPDATE one_time_passes
      SET dream_image_credits = dream_image_credits + ${input.credits}
      WHERE stripe_session_id = ${input.oneTimeSessionId}
    `
  }
  return true
}

export async function markDreamImageCreditUsed(input: { userId?: string | null; oneTimeSessionId?: string | null }): Promise<void> {
  if (!hasDatabase()) {
    const purchase = [...memory().dreamImagePurchases]
      .reverse()
      .find((item) =>
        input.userId ? item.userId === input.userId && item.creditsUsed < item.credits : item.oneTimeSessionId === input.oneTimeSessionId && item.creditsUsed < item.credits,
      )
    if (purchase) purchase.creditsUsed += 1
    return
  }
  await ensureSchema()
  if (input.userId) {
    await sql()`
      UPDATE dream_image_purchases
      SET credits_used = credits_used + 1
      WHERE id = (
        SELECT id FROM dream_image_purchases
        WHERE user_id = ${input.userId} AND credits_used < credits
        ORDER BY created_at ASC
        LIMIT 1
      )
    `
    return
  }
  if (input.oneTimeSessionId) {
    await sql()`
      UPDATE dream_image_purchases
      SET credits_used = credits_used + 1
      WHERE one_time_session_id = ${input.oneTimeSessionId} AND credits_used < credits
    `
  }
}

export async function unmarkDreamImageCreditUsed(input: { userId?: string | null; oneTimeSessionId?: string | null }): Promise<void> {
  if (!hasDatabase()) {
    const purchase = memory().dreamImagePurchases.find((item) =>
      input.userId ? item.userId === input.userId && item.creditsUsed > 0 : item.oneTimeSessionId === input.oneTimeSessionId && item.creditsUsed > 0,
    )
    if (purchase) purchase.creditsUsed -= 1
    return
  }
  await ensureSchema()
  if (input.userId) {
    await sql()`
      UPDATE dream_image_purchases
      SET credits_used = credits_used - 1
      WHERE id = (
        SELECT id FROM dream_image_purchases
        WHERE user_id = ${input.userId} AND credits_used > 0
        ORDER BY created_at DESC
        LIMIT 1
      )
    `
    return
  }
  if (input.oneTimeSessionId) {
    await sql()`
      UPDATE dream_image_purchases
      SET credits_used = GREATEST(credits_used - 1, 0)
      WHERE one_time_session_id = ${input.oneTimeSessionId}
    `
  }
}

export async function getDreamImageSalesSummary(): Promise<DreamImageSalesSummary> {
  if (!hasDatabase()) {
    const purchases = memory().dreamImagePurchases
    return {
      packsSold: purchases.length,
      creditsSold: purchases.reduce((sum, item) => sum + item.credits, 0),
      creditsUsed: purchases.reduce((sum, item) => sum + item.creditsUsed, 0),
      revenueCents: purchases.reduce((sum, item) => sum + item.amountCents, 0),
    }
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT
      COUNT(*)::int AS packs_sold,
      COALESCE(SUM(credits), 0)::int AS credits_sold,
      COALESCE(SUM(credits_used), 0)::int AS credits_used,
      COALESCE(SUM(amount_cents), 0)::int AS revenue_cents
    FROM dream_image_purchases
  `
  return {
    packsSold: Number(rows[0]?.packs_sold ?? 0),
    creditsSold: Number(rows[0]?.credits_sold ?? 0),
    creditsUsed: Number(rows[0]?.credits_used ?? 0),
    revenueCents: Number(rows[0]?.revenue_cents ?? 0),
  }
}

export async function addDreamImageEmailCredits(email: string, credits: number): Promise<void> {
  const key = email.trim().toLowerCase()
  if (!key || credits <= 0) return
  if (!hasDatabase()) {
    memory().dreamImageEmailCredits[key] = (memory().dreamImageEmailCredits[key] ?? 0) + credits
    return
  }
  await ensureSchema()
  await sql()`
    INSERT INTO dream_image_email_credits (email, credits, updated_at)
    VALUES (${key}, ${credits}, NOW())
    ON CONFLICT (email) DO UPDATE
    SET credits = dream_image_email_credits.credits + ${credits}, updated_at = NOW()
  `
}

export async function spendDreamImageEmailCredit(email: string): Promise<void> {
  const key = email.trim().toLowerCase()
  if (!key) return
  if (!hasDatabase()) {
    const current = memory().dreamImageEmailCredits[key] ?? 0
    memory().dreamImageEmailCredits[key] = Math.max(0, current - 1)
    return
  }
  await ensureSchema()
  await sql()`
    UPDATE dream_image_email_credits
    SET credits = GREATEST(credits - 1, 0), updated_at = NOW()
    WHERE email = ${key}
  `
}

export async function setOneTimeBuyerEmail(sessionId: string, email: string): Promise<void> {
  const key = email.trim().toLowerCase()
  if (!sessionId || !key) return
  if (!hasDatabase()) {
    const pass = memory().oneTime.find((item) => item.stripeSessionId === sessionId)
    if (pass) pass.buyerEmail = key
    return
  }
  await ensureSchema()
  await sql()`UPDATE one_time_passes SET buyer_email = ${key} WHERE stripe_session_id = ${sessionId}`
}

export async function claimDreamImageCreditsForEmail(userId: string, email: string): Promise<number> {
  const key = email.trim().toLowerCase()
  if (!userId || !key) return 0
  if (!hasDatabase()) {
    const credits = memory().dreamImageEmailCredits[key] ?? 0
    if (credits > 0) {
      memory().dreamImageCredits[userId] = (memory().dreamImageCredits[userId] ?? 0) + credits
      memory().dreamImageEmailCredits[key] = 0
      for (const pass of memory().oneTime) {
        if (pass.buyerEmail === key) pass.dreamImageCredits = 0
      }
    }
    return credits
  }
  await ensureSchema()
  const existing = await sql()`SELECT credits FROM dream_image_email_credits WHERE email = ${key} LIMIT 1`
  const credits = Number(existing[0]?.credits ?? 0)
  if (credits > 0) {
    await sql()`
      UPDATE dream_image_email_credits
      SET credits = 0, updated_at = NOW()
      WHERE email = ${key}
    `
  }
  if (credits > 0) {
    await sql()`
      UPDATE users
      SET dream_image_credits = dream_image_credits + ${credits}
      WHERE id = ${userId}
    `
    await sql()`
      UPDATE one_time_passes
      SET dream_image_credits = 0
      WHERE buyer_email = ${key}
    `
  }
  return credits
}

export async function recordEmailSend(input: {
  id: string
  emailType: string
  success: boolean
  recipientHash: string | null
  sentAt?: string
}): Promise<void> {
  const sentAt = input.sentAt ?? new Date().toISOString()
  if (!hasDatabase()) {
    memory().emailSendLog.push({ sentAt, success: input.success })
    return
  }
  await ensureSchema()
  await sql()`
    INSERT INTO email_send_log (id, sent_at, email_type, success, recipient_hash)
    VALUES (${input.id}, ${sentAt}, ${input.emailType}, ${input.success}, ${input.recipientHash})
  `
}

export async function countSuccessfulEmailsSince(since: Date): Promise<number> {
  if (!hasDatabase()) {
    return memory().emailSendLog.filter((item) => item.success && new Date(item.sentAt) >= since).length
  }
  await ensureSchema()
  const rows = await sql()`
    SELECT COUNT(*)::int AS count
    FROM email_send_log
    WHERE success = TRUE AND sent_at >= ${since.toISOString()}
  `
  return Number(rows[0]?.count ?? 0)
}
