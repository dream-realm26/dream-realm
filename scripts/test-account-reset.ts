import { readFileSync } from 'node:fs'
import {
  previewAccountReset,
  resetMemberAccountData,
  resetTargetError,
  setCancelSubscriptionForTests,
} from '../lib/account-reset.ts'
import { createId } from '../lib/ids.ts'
import { createUser, findUserById, getSql, updateUser } from '../lib/store.ts'
import { ownerResetAllowed } from '../lib/account-reset.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')

const card = readFileSync(new URL('../components/owner/AccountResetCard.tsx', import.meta.url), 'utf8')
const route = readFileSync(new URL('../app/api/owner/account-reset/route.ts', import.meta.url), 'utf8')
assert(card.includes("Reset a member&apos;s account"), 'The admin card must use the member reset title')
assert(card.includes('This cancels their subscription immediately. No refund is issued automatically; refund in Stripe if needed.'), 'Paid subscriptions must show the refund warning')
assert(!/\binterpretation\b/i.test(card) && !/\breading\b/i.test(card), 'The reset card must not use interpretation or reading')
assert(route.includes('status: 403'), 'Non-owners must be refused')
assert(route.includes('ownerResetAllowed'), 'The server must re-check OWNER_EMAILS')
assert(route.includes('status: 403'), 'Non-owners must get 403')

const stamp = Date.now()
const owner = await createUser({
  email: `owner-reset-${stamp}@example.com`,
  name: 'Owner',
  passwordHash: 'owner-hash',
})
const target = await createUser({
  email: `target-reset-${stamp}@example.com`,
  name: 'Target',
  passwordHash: 'target-hash',
})
const other = await createUser({
  email: `other-reset-${stamp}@example.com`,
  name: 'Other',
  passwordHash: 'other-hash',
})
const otherOwner = await createUser({
  email: `other-owner-${stamp}@example.com`,
  name: 'Other owner',
  passwordHash: 'other-owner-hash',
})

process.env.OWNER_EMAILS = `${owner.email},${otherOwner.email}`
assert(!ownerResetAllowed(null) && !ownerResetAllowed(other.email), 'A missing session or a non-owner must be refused')
assert(ownerResetAllowed(owner.email), 'An owner email must be allowed')
assert(route.includes("if (!actor) return Response.json({ error: 'Not allowed.' }, { status: 403 })"), 'The route must return 403 when the owner check fails')

assert(resetTargetError(owner, null) === 'That account was not found.', 'A missing account must be reported')
assert(
  resetTargetError(owner, otherOwner) === 'Another owner account cannot be reset.',
  'An owner must not reset a different owner',
)
assert(resetTargetError(owner, owner) == null, 'An owner may reset their own account')

const db = await getSql()
if (!db) throw new Error('Database unavailable')

async function seed(userId: string, email: string, label: string) {
  const dreamId = createId('drm_')
  await db`
    INSERT INTO dreams (id, user_id, title, dream_text, tier, result, dream_date, unfold_note, created_at)
    VALUES (${dreamId}, ${userId}, ${label}, ${`${label} dream`}, 'free', ${db.json({ title: label, symbols: [] })}, '2027-01-02', 'follow-up', NOW())
  `
  await db`
    INSERT INTO journal_entries (id, user_id, title, body, mood, entry_date, dream_id, created_at, updated_at)
    VALUES (${createId('jnl_')}, ${userId}, ${label}, 'note', '', '2027-01-02', ${dreamId}, NOW(), NOW())
  `
  await db`
    INSERT INTO reading_shares (token, dream_id, user_id, revoked, created_at)
    VALUES (${createId('shr_')}, ${dreamId}, ${userId}, FALSE, NOW())
  `
  await db`
    INSERT INTO dream_images (id, user_id, dream_id, image_data_url, created_at)
    VALUES (${createId('img_')}, ${userId}, ${dreamId}, 'data:image/png;base64,aa', NOW())
  `
  await db`
    INSERT INTO testimonies (
      id, user_id, dream_id, display_name, display_choice, dream_text, interpretation_excerpt,
      what_happened, dream_date, reading_date, status, consent_at, created_at, updated_at
    )
    VALUES (
      ${createId('tst_')}, ${userId}, ${dreamId}, 'Member', 'anonymous', ${`${label} dream`}, 'excerpt',
      'later', '2027-01-02', '2027-01-02', 'pending', NOW(), NOW(), NOW()
    )
  `
  await db`
    INSERT INTO dream_image_purchases (
      id, stripe_session_id, user_id, pack_id, credits, amount_cents, credits_used, created_at
    )
    VALUES (${createId('dip_')}, ${`cs_${label}_${stamp}`}, ${userId}, 'pack5', 5, 400, 0, NOW())
  `
  await db`
    INSERT INTO one_time_passes (id, stripe_session_id, used, dream_image_credits, buyer_email, created_at)
    VALUES (${createId('otp_')}, ${`cs_once_${label}_${stamp}`}, FALSE, 0, ${email}, NOW())
  `
  await db`
    INSERT INTO dream_image_email_credits (email, credits, updated_at)
    VALUES (${email}, 2, NOW())
  `
  await db`UPDATE users SET dream_image_credits = 4, plan = 'seeker', stripe_subscription_id = ${`sub_${label}`} WHERE id = ${userId}`
}

await seed(target.id, target.email, 'target')
await seed(other.id, other.email, 'other')
await updateUser(target.id, { plan: 'seeker', stripeSubscriptionId: `sub_target_${stamp}` })

const preview = await previewAccountReset({
  id: target.id,
  email: target.email,
  plan: 'seeker',
  createdAt: target.createdAt,
})
assert(preview.counts.dreams === 1, 'Preview must count the target dreams')
assert(preview.paidSubscription, 'A paid subscription must be flagged before reset')

let missingHandled = false
try {
  await resetMemberAccountData({
    actorId: owner.id,
    actorEmail: owner.email,
    targetUserId: 'usr_does_not_exist',
    confirmationEmail: 'nobody@example.com',
  })
} catch (error) {
  missingHandled = error instanceof Error && error.message === 'That account was not found.'
}
assert(missingHandled, 'A client-supplied id for a nonexistent user must be handled')

let otherOwnerBlocked = false
try {
  await resetMemberAccountData({
    actorId: owner.id,
    actorEmail: owner.email,
    targetUserId: otherOwner.id,
    confirmationEmail: otherOwner.email,
  })
} catch (error) {
  otherOwnerBlocked = error instanceof Error && error.message === 'Another owner account cannot be reset.'
}
assert(otherOwnerBlocked, 'Another owner account must stay protected')

const canceled: string[] = []
setCancelSubscriptionForTests(async (subscriptionId) => {
  canceled.push(subscriptionId)
  return 'canceled'
})

const result = await resetMemberAccountData({
  actorId: owner.id,
  actorEmail: owner.email,
  targetUserId: target.id,
  confirmationEmail: target.email,
})
setCancelSubscriptionForTests(null)

assert(result.counts.dreams === 1 && result.counts.journalEntries === 1, 'Reset counts must match the deleted target rows')
assert(canceled[0] === `sub_target_${stamp}`, 'The target subscription must be canceled')

const targetAfter = await findUserById(target.id)
const otherAfter = await findUserById(other.id)
assert(targetAfter?.passwordHash === 'target-hash', 'The target login credentials must stay')
assert(targetAfter?.plan === 'none', 'The target plan must be Free')
assert(targetAfter?.stripeSubscriptionId == null, 'The stored subscription must be cleared')
assert(otherAfter?.passwordHash === 'other-hash' && otherAfter.plan === 'seeker', 'The other member plan and login must stay')

async function count(sqlText: string, value: string): Promise<number> {
  const rows = await db.unsafe(sqlText, [value])
  return Number(rows[0]?.count ?? 0)
}

assert(await count('SELECT COUNT(*)::int AS count FROM dreams WHERE user_id = $1', target.id) === 0, 'Target dreams must be deleted')
assert(await count('SELECT COUNT(*)::int AS count FROM journal_entries WHERE user_id = $1', target.id) === 0, 'Target journal must be deleted')
assert(await count('SELECT COUNT(*)::int AS count FROM dreams WHERE user_id = $1', other.id) === 1, 'Another member dreams must stay')
assert(await count('SELECT COUNT(*)::int AS count FROM journal_entries WHERE user_id = $1', other.id) === 1, 'Another member journal must stay')
assert(await count('SELECT COUNT(*)::int AS count FROM testimonies WHERE user_id = $1', other.id) === 1, 'Another member Shared Dreams story must stay')
assert(await count('SELECT COUNT(*)::int AS count FROM dream_images WHERE user_id = $1', other.id) === 1, 'Another member images must stay')

const audits = await db`SELECT actor_user_id, target_user_id, counts FROM account_reset_log WHERE target_user_id = ${target.id}`
assert(audits.length === 1, 'The reset must write one audit row')
assert(String(audits[0]?.actor_user_id) === owner.id, 'The audit row must record who reset the account')
assert(!JSON.stringify(audits[0]).includes('target dream'), 'The audit row must not include dream text')

await db.end({ timeout: 1 })
console.log('Account reset deletes only the target member and keeps other accounts')
