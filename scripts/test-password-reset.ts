import bcrypt from 'bcryptjs'
import { createUser, findUserByEmail } from '../lib/store.ts'
import {
  RESET_GENERIC_MESSAGE,
  hashResetToken,
  requestPasswordReset,
  resetPasswordWithToken,
  sessionPredatesPasswordChange,
} from '../lib/password-reset.ts'
import { consumePasswordResetToken } from '../lib/store.ts'

const sent: { to: string; link: string }[] = []

async function sendEmail(to: string, link: string) {
  sent.push({ to, link })
}

function tokenFromLink(link: string): string {
  return new URL(link).searchParams.get('token') ?? ''
}

const user = await createUser({
  email: `reset-${Date.now()}@example.com`,
  name: 'Reset Tester',
  passwordHash: await bcrypt.hash('original-password', 10),
})

const unknown = await requestPasswordReset({
  email: 'missing-account@example.com',
  ip: '203.0.113.10',
  sendEmail,
})
if (!unknown.ok || unknown.message !== RESET_GENERIC_MESSAGE) {
  throw new Error('Unknown email should get the same generic reset response')
}
if (sent.length !== 0) {
  throw new Error('Unknown email must not send a reset message')
}

const requested = await requestPasswordReset({
  email: user.email,
  ip: '203.0.113.11',
  sendEmail,
})
if (!requested.ok || requested.message !== RESET_GENERIC_MESSAGE) {
  throw new Error('Known email should get the generic reset response')
}
if (sent.length !== 1 || sent[0]?.to !== user.email) {
  throw new Error('Known email should send one reset message')
}

const token = tokenFromLink(sent[0].link)
if (!token) throw new Error('Reset link is missing a token')

const invalid = await resetPasswordWithToken({ token: 'not-a-real-token', password: 'new-password' })
if (invalid.ok) throw new Error('Invalid token should be rejected')

const expired = await resetPasswordWithToken({
  token,
  password: 'new-password',
  now: new Date(Date.now() + 2 * 60 * 60 * 1000),
})
if (expired.ok) throw new Error('Expired token should be rejected')

const stillValid = await consumePasswordResetToken(hashResetToken(token), new Date().toISOString())
if (stillValid !== user.id) {
  throw new Error('An expired attempt should not consume a still-valid token')
}

const reuse = await resetPasswordWithToken({ token, password: 'another-password' })
if (reuse.ok) throw new Error('A used token should be rejected')

sent.length = 0
const second = await requestPasswordReset({
  email: user.email,
  ip: '203.0.113.12',
  sendEmail,
})
if (!second.ok) throw new Error('A later reset request should succeed')
const fresh = tokenFromLink(sent[0]?.link ?? '')
const changed = await resetPasswordWithToken({ token: fresh, password: 'brand-new-password' })
if (!changed.ok) throw new Error(`Valid token should reset the password: ${changed.ok ? '' : changed.error}`)

const updated = await findUserByEmail(user.email)
if (!updated?.passwordChangedAt) throw new Error('Reset should record password_changed_at')
if (!(await bcrypt.compare('brand-new-password', updated.passwordHash))) {
  throw new Error('Reset should store a bcrypt hash of the new password')
}
if (sessionPredatesPasswordChange(null, updated.passwordChangedAt) !== true) {
  throw new Error('Older sessions should be rejected after a reset')
}
if (sessionPredatesPasswordChange(updated.passwordChangedAt, updated.passwordChangedAt) !== false) {
  throw new Error('A session issued after reset should stay valid')
}
if (sessionPredatesPasswordChange(null, null) !== false) {
  throw new Error('Users who have not reset should keep current sessions')
}

console.log('Password reset expiry, reuse, invalid token, and unknown email checks passed')
