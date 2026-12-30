import bcrypt from 'bcryptjs'
import { createId } from '../lib/ids.ts'
import { redeemSignupTesterCode, validateSignupTesterCode } from '../lib/signup-tester.ts'
import {
  createTesterCode,
  createUser,
  findUserByEmail,
  getActiveTesterGrant,
  redeemTesterCode,
  revokeTesterCode,
} from '../lib/store.ts'
import { generateTesterCode, testerGrantActive } from '../lib/tester.ts'
import { recordFailedTesterCodeAttempt, testerCodeRateLimited } from '../lib/tester-rate-limit.ts'

async function makeUser() {
  return createUser({
    email: `signup-tester-${createId()}@example.com`,
    name: 'Signup Tester',
    passwordHash: await bcrypt.hash('password12', 10),
  })
}

const validCode = await createTesterCode({
  id: createId('tcd_'),
  code: generateTesterCode(),
  label: 'Signup valid',
  maxRedemptions: 1,
})

const invalid = await validateSignupTesterCode('DREAM-NOPE-CODE', '203.0.113.20')
if (invalid.ok) throw new Error('An invalid tester code should be rejected before signup')
if (await findUserByEmail('should-not-exist@example.com')) {
  throw new Error('Invalid tester code created an account')
}

const blank = await validateSignupTesterCode('  ', '203.0.113.20')
if (!blank.ok || blank.code !== null) throw new Error('A blank tester code should leave signup unchanged')

const accepted = await validateSignupTesterCode(validCode.code.toLowerCase(), '203.0.113.21')
if (!accepted.ok || accepted.code !== validCode.code) {
  throw new Error('A valid tester code should pass signup validation')
}

const user = await makeUser()
const redeemed = await redeemSignupTesterCode({
  userId: user.id,
  email: user.email,
  code: accepted.code!,
})
if (!redeemed.ok) throw new Error(`Signup redeem failed: ${redeemed.error}`)
if (!testerGrantActive(await getActiveTesterGrant(user.id))) {
  throw new Error('Signup with a valid code should grant tester access')
}

const used = await validateSignupTesterCode(validCode.code, '203.0.113.22')
if (used.ok) throw new Error('A used tester code should be rejected before a second account is created')

const revokedCode = await createTesterCode({
  id: createId('tcd_'),
  code: generateTesterCode(),
  label: 'Signup revoked',
  maxRedemptions: 1,
})
await revokeTesterCode(revokedCode.id)
const revoked = await validateSignupTesterCode(revokedCode.code, '203.0.113.23')
if (revoked.ok) throw new Error('A revoked tester code should be rejected before signup')

const other = await makeUser()
const leftover = await redeemTesterCode({
  userId: other.id,
  email: other.email,
  code: revokedCode.code,
  redemptionId: createId('trd_'),
})
if (leftover.ok) throw new Error('A revoked code was still redeemable')

const rateIp = '203.0.113.24'
for (let i = 0; i < 8; i++) await recordFailedTesterCodeAttempt(rateIp)
if (!(await testerCodeRateLimited(rateIp))) {
  throw new Error('Repeated failed tester code attempts should be rate limited')
}
const limited = await validateSignupTesterCode(generateTesterCode(), rateIp)
if (limited.ok || limited.status !== 429) {
  throw new Error('Signup should refuse tester codes after too many failed attempts')
}

console.log('Signup tester-code validation, redeem, and rate limit checks passed')
