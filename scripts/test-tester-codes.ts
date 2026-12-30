import { createId } from '../lib/ids.ts'
import {
  createTesterCode,
  createUser,
  getActiveTesterGrant,
  redeemTesterCode,
  revokeTesterCode,
  updateUser,
} from '../lib/store.ts'
import { effectivePlan, generateTesterCode, testerGrantActive } from '../lib/tester.ts'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required')
}

async function makeUser(plan: 'none' | 'seeker' | 'disciple' = 'none') {
  const user = await createUser({
    email: `tester-${createId()}@example.com`,
    name: 'Tester',
    passwordHash: 'hash',
  })
  if (plan !== 'none') await updateUser(user.id, { plan })
  return { ...user, plan }
}

const code = await createTesterCode({
  id: createId('tcd_'),
  code: generateTesterCode(),
  label: 'Redeem test',
  maxRedemptions: 1,
})

const first = await makeUser()
const redeemed = await redeemTesterCode({
  userId: first.id,
  email: first.email,
  code: code.code,
  redemptionId: createId('trd_'),
})
if (!redeemed.ok) throw new Error(`Redeem failed: ${redeemed.error}`)
const grant = await getActiveTesterGrant(first.id)
if (!testerGrantActive(grant) || effectivePlan(first.plan, true) !== 'disciple') {
  throw new Error('A redeemed code should grant Disciple access')
}

const again = await redeemTesterCode({
  userId: first.id,
  email: first.email,
  code: code.code,
  redemptionId: createId('trd_'),
})
if (again.ok) throw new Error('The same account redeemed one code twice')

const second = await makeUser()
const exhausted = await redeemTesterCode({
  userId: second.id,
  email: second.email,
  code: code.code,
  redemptionId: createId('trd_'),
})
if (exhausted.ok) throw new Error('A code past its redemption limit was accepted')

const expiredUser = await makeUser()
const expiredCode = await createTesterCode({
  id: createId('tcd_'),
  code: generateTesterCode(),
  label: 'Expired',
  maxRedemptions: 1,
})
const past = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
const expiredRedeem = await redeemTesterCode({
  userId: expiredUser.id,
  email: expiredUser.email,
  code: expiredCode.code,
  redemptionId: createId('trd_'),
  now: past,
})
if (!expiredRedeem.ok) throw new Error(`Expired setup failed: ${expiredRedeem.error}`)
if (await getActiveTesterGrant(expiredUser.id)) {
  throw new Error('An expired tester grant was still treated as active')
}

const revokedUser = await makeUser()
const revokedCode = await createTesterCode({
  id: createId('tcd_'),
  code: generateTesterCode(),
  label: 'Revoked',
  maxRedemptions: 1,
})
const revokedRedeem = await redeemTesterCode({
  userId: revokedUser.id,
  email: revokedUser.email,
  code: revokedCode.code,
  redemptionId: createId('trd_'),
})
if (!revokedRedeem.ok) throw new Error(`Revoke setup failed: ${revokedRedeem.error}`)
await revokeTesterCode(revokedCode.id)
if (await getActiveTesterGrant(revokedUser.id)) {
  throw new Error('Revoking a code left tester access active')
}

const paid = await makeUser('seeker')
const paidCode = await createTesterCode({
  id: createId('tcd_'),
  code: generateTesterCode(),
  label: 'Paid seeker',
  maxRedemptions: 1,
})
const paidRedeem = await redeemTesterCode({
  userId: paid.id,
  email: paid.email,
  code: paidCode.code,
  redemptionId: createId('trd_'),
})
if (!paidRedeem.ok) throw new Error(`Paid user could not redeem: ${paidRedeem.error}`)
if (effectivePlan('seeker', true) !== 'disciple') {
  throw new Error('A paid Seeker with tester access should receive Disciple features')
}
if (effectivePlan('seeker', false) !== 'seeker') {
  throw new Error('A paid Seeker should keep Seeker after tester access ends')
}
if (effectivePlan('disciple', true) !== 'disciple') {
  throw new Error('A paid Disciple should stay Disciple')
}

console.log('tester codes redeem, expire, revoke, and respect limits')
process.exit(0)
