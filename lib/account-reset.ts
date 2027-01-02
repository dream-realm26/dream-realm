import { createId } from './ids'
import { isOwnerEmail } from './marketing'
import { recordSiteError } from './monitor-log'
import { findUserByEmail, findUserById, getSql, hasDatabase } from './store'
import { getStripe } from './stripe'

export type AccountResetCounts = {
  dreams: number
  journalEntries: number
  shareLinks: number
  dreamImages: number
  dreamImagePurchases: number
  oneTimePasses: number
  emailImageCredits: number
  sharedDreams: number
  testerAccess: number
}

export type ResetMember = {
  id: string
  email: string
  plan: string
  createdAt: string
}

export type AccountResetPreview = {
  member: ResetMember
  counts: AccountResetCounts
  paidSubscription: boolean
}

export type AccountResetResult = {
  counts: AccountResetCounts
  plan: 'none'
  stripe: 'canceled' | 'none' | 'already-canceled'
  targetUserId: string
  targetEmail: string
}

export type AccountResetAudit = {
  id: string
  createdAt: string
  actorUserId: string
  actorEmail: string
  targetUserId: string
  counts: AccountResetCounts
}

export type StripeCancelResult = 'canceled' | 'already-canceled'

type CancelSubscription = (subscriptionId: string) => Promise<StripeCancelResult>

let cancelSubscriptionForTests: CancelSubscription | null = null
let auditReady: Promise<void> | null = null

export function setCancelSubscriptionForTests(fn: CancelSubscription | null): void {
  cancelSubscriptionForTests = fn
}

export function planLabel(plan: string): string {
  if (plan === 'seeker') return 'Seeker'
  if (plan === 'disciple') return 'Disciple'
  return 'Free'
}

function emptyCounts(): AccountResetCounts {
  return {
    dreams: 0,
    journalEntries: 0,
    shareLinks: 0,
    dreamImages: 0,
    dreamImagePurchases: 0,
    oneTimePasses: 0,
    emailImageCredits: 0,
    sharedDreams: 0,
    testerAccess: 0,
  }
}

function countOf(rows: Array<{ count?: unknown }>): number {
  return Number(rows[0]?.count ?? 0)
}

async function ensureAuditTable(): Promise<void> {
  if (!hasDatabase()) return
  if (!auditReady) {
    auditReady = (async () => {
      const db = await getSql()
      if (!db) return
      await db`
        CREATE TABLE IF NOT EXISTS account_reset_log (
          id TEXT PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          actor_user_id TEXT NOT NULL,
          actor_email TEXT NOT NULL,
          target_user_id TEXT NOT NULL,
          counts JSONB NOT NULL
        )
      `
      await db`CREATE INDEX IF NOT EXISTS account_reset_log_created_at_idx ON account_reset_log (created_at)`
    })()
  }
  await auditReady
}

async function cancelStripeSubscription(subscriptionId: string): Promise<StripeCancelResult> {
  if (cancelSubscriptionForTests) return cancelSubscriptionForTests(subscriptionId)
  const stripe = getStripe()
  if (!stripe) {
    throw new Error('Stripe is not configured, so the subscription could not be canceled.')
  }
  try {
    await stripe.subscriptions.cancel(subscriptionId)
    return 'canceled'
  } catch (error) {
    const current = await stripe.subscriptions.retrieve(subscriptionId).catch(() => null)
    if (current?.status === 'canceled') return 'already-canceled'
    throw error
  }
}

function mapMember(row: Record<string, unknown>): ResetMember {
  return {
    id: String(row.id),
    email: String(row.email),
    plan: String(row.plan || 'none'),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}

export function ownerResetAllowed(email: string | null | undefined): boolean {
  return isOwnerEmail(email)
}

export function resetTargetError(
  actor: { id: string; email: string },
  target: { id: string; email: string } | null,
): string | null {
  if (!target) return 'That account was not found.'
  if (isOwnerEmail(target.email) && target.id !== actor.id) {
    return 'Another owner account cannot be reset.'
  }
  return null
}

export async function listResetMembers(): Promise<ResetMember[]> {
  const db = await getSql()
  if (!db) return []
  const rows = await db`SELECT id, email, plan, created_at FROM users ORDER BY created_at DESC`
  return rows.map((row) => mapMember(row as Record<string, unknown>))
}

export async function findResetMember(input: { userId?: string; email?: string }): Promise<ResetMember | null> {
  const db = await getSql()
  if (!db) return null
  if (input.userId) {
    const rows = await db`SELECT id, email, plan, created_at FROM users WHERE id = ${input.userId} LIMIT 1`
    return rows[0] ? mapMember(rows[0] as Record<string, unknown>) : null
  }
  const email = input.email?.trim().toLowerCase()
  if (!email) return null
  const rows = await db`SELECT id, email, plan, created_at FROM users WHERE email = ${email} LIMIT 1`
  return rows[0] ? mapMember(rows[0] as Record<string, unknown>) : null
}

async function countTargetRows(userId: string, email: string): Promise<AccountResetCounts> {
  const db = await getSql()
  if (!db) return emptyCounts()
  const counts = emptyCounts()
  counts.sharedDreams = countOf(await db`SELECT COUNT(*)::int AS count FROM testimonies WHERE user_id = ${userId}`)
  counts.shareLinks = countOf(await db`SELECT COUNT(*)::int AS count FROM reading_shares WHERE user_id = ${userId}`)
  counts.dreamImages = countOf(await db`SELECT COUNT(*)::int AS count FROM dream_images WHERE user_id = ${userId}`)
  counts.journalEntries = countOf(await db`SELECT COUNT(*)::int AS count FROM journal_entries WHERE user_id = ${userId}`)
  counts.dreams = countOf(await db`SELECT COUNT(*)::int AS count FROM dreams WHERE user_id = ${userId}`)
  counts.dreamImagePurchases = countOf(await db`SELECT COUNT(*)::int AS count FROM dream_image_purchases WHERE user_id = ${userId}`)
  counts.oneTimePasses = countOf(await db`SELECT COUNT(*)::int AS count FROM one_time_passes WHERE lower(buyer_email) = ${email}`)
  counts.emailImageCredits = countOf(await db`SELECT COUNT(*)::int AS count FROM dream_image_email_credits WHERE email = ${email}`)
  counts.testerAccess = countOf(await db`SELECT COUNT(*)::int AS count FROM tester_redemptions WHERE user_id = ${userId}`)
  return counts
}

export async function previewAccountReset(member: ResetMember): Promise<AccountResetPreview> {
  const user = await findUserById(member.id)
  return {
    member,
    counts: await countTargetRows(member.id, member.email),
    paidSubscription: Boolean(user?.stripeSubscriptionId) && (member.plan === 'seeker' || member.plan === 'disciple'),
  }
}

export async function listRecentAccountResets(limit = 10): Promise<AccountResetAudit[]> {
  await ensureAuditTable()
  const db = await getSql()
  if (!db) return []
  const rows = await db`
    SELECT id, created_at, actor_user_id, actor_email, target_user_id, counts
    FROM account_reset_log
    ORDER BY created_at DESC
    LIMIT ${limit}
  `
  return rows.map((row) => ({
    id: String(row.id),
    createdAt: new Date(String(row.created_at)).toISOString(),
    actorUserId: String(row.actor_user_id),
    actorEmail: String(row.actor_email),
    targetUserId: String(row.target_user_id),
    counts: { ...emptyCounts(), ...(row.counts as Partial<AccountResetCounts>) },
  }))
}

export async function resetMemberAccountData(input: {
  actorId: string
  actorEmail: string
  targetUserId: string
  confirmationEmail: string
}): Promise<AccountResetResult> {
  if (!hasDatabase()) throw new Error('The database is not available.')
  const target = await findUserById(input.targetUserId)
  const blocked = resetTargetError({ id: input.actorId, email: input.actorEmail }, target)
  if (blocked || !target) throw new Error(blocked || 'That account was not found.')
  if (input.confirmationEmail.trim() !== target.email) {
    throw new Error('Type the target account email to confirm.')
  }

  let stripe: AccountResetResult['stripe'] = 'none'
  if (target.stripeSubscriptionId) {
    stripe = await cancelStripeSubscription(target.stripeSubscriptionId)
  }

  const db = await getSql()
  if (!db) throw new Error('The database is not available.')

  const counts = await db.begin(async (tx) => {
    const next = emptyCounts()
    next.sharedDreams = countOf(await tx`SELECT COUNT(*)::int AS count FROM testimonies WHERE user_id = ${target.id}`)
    next.shareLinks = countOf(await tx`SELECT COUNT(*)::int AS count FROM reading_shares WHERE user_id = ${target.id}`)
    next.dreamImages = countOf(await tx`SELECT COUNT(*)::int AS count FROM dream_images WHERE user_id = ${target.id}`)
    next.journalEntries = countOf(await tx`SELECT COUNT(*)::int AS count FROM journal_entries WHERE user_id = ${target.id}`)
    next.dreams = countOf(await tx`SELECT COUNT(*)::int AS count FROM dreams WHERE user_id = ${target.id}`)
    next.dreamImagePurchases = countOf(await tx`SELECT COUNT(*)::int AS count FROM dream_image_purchases WHERE user_id = ${target.id}`)
    next.oneTimePasses = countOf(await tx`SELECT COUNT(*)::int AS count FROM one_time_passes WHERE lower(buyer_email) = ${target.email}`)
    next.emailImageCredits = countOf(await tx`SELECT COUNT(*)::int AS count FROM dream_image_email_credits WHERE email = ${target.email}`)
    next.testerAccess = countOf(await tx`SELECT COUNT(*)::int AS count FROM tester_redemptions WHERE user_id = ${target.id}`)

    await tx`DELETE FROM testimonies WHERE user_id = ${target.id}`
    await tx`DELETE FROM reading_shares WHERE user_id = ${target.id}`
    await tx`DELETE FROM dream_images WHERE user_id = ${target.id}`
    await tx`DELETE FROM journal_entries WHERE user_id = ${target.id}`
    await tx`DELETE FROM dreams WHERE user_id = ${target.id}`
    await tx`DELETE FROM dream_image_purchases WHERE user_id = ${target.id}`
    await tx`DELETE FROM one_time_passes WHERE lower(buyer_email) = ${target.email}`
    await tx`DELETE FROM dream_image_email_credits WHERE email = ${target.email}`
    await tx`DELETE FROM tester_redemptions WHERE user_id = ${target.id}`
    await tx`
      UPDATE users
      SET plan = 'none',
          billing_interval = NULL,
          stripe_subscription_id = NULL,
          dream_image_credits = 0
      WHERE id = ${target.id}
    `
    return next
  })

  await ensureAuditTable()
  await db`
    INSERT INTO account_reset_log (id, created_at, actor_user_id, actor_email, target_user_id, counts)
    VALUES (${createId('rst_')}, NOW(), ${input.actorId}, ${input.actorEmail}, ${target.id}, ${db.json(counts)})
  `
  const summary = [
    `actor ${input.actorId}`,
    `target ${target.id}`,
    `dreams ${counts.dreams}`,
    `journal ${counts.journalEntries}`,
    `shares ${counts.shareLinks}`,
    `images ${counts.dreamImages}`,
    `purchases ${counts.dreamImagePurchases}`,
    `one-time ${counts.oneTimePasses}`,
    `email credits ${counts.emailImageCredits}`,
    `shared dreams ${counts.sharedDreams}`,
    `tester access ${counts.testerAccess}`,
    `stripe ${stripe}`,
  ].join(', ')
  await recordSiteError('account-reset', `Member account data reset. ${summary}`)

  return { counts, plan: 'none', stripe, targetUserId: target.id, targetEmail: target.email }
}

export async function findResetMemberByEmail(email: string): Promise<ResetMember | null> {
  const user = await findUserByEmail(email)
  if (!user) return null
  return { id: user.id, email: user.email, plan: user.plan, createdAt: user.createdAt }
}
