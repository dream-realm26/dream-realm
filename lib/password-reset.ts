import { createHash, randomBytes } from 'crypto'
import bcrypt from 'bcryptjs'
import { appUrl } from './stripe'
import { createId } from './ids'
import {
  consumePasswordResetToken,
  countPasswordResetAttempts,
  findUserByEmail,
  recordPasswordResetAttempt,
  replacePasswordResetToken,
  updateUser,
} from './store'

export const RESET_TOKEN_BYTES = 32
export const RESET_TTL_MS = 60 * 60 * 1000
export const RESET_RATE_LIMIT = 3
export const RESET_GENERIC_MESSAGE =
  'If an account exists for that email, we sent a reset link. The link expires in 1 hour.'
export const RESET_UNAVAILABLE_MESSAGE = 'Password reset is not available yet.'
export const RESET_RATE_LIMIT_MESSAGE = 'Please wait a while before requesting another reset link.'

export function passwordResetAvailable(): boolean {
  return Boolean(process.env.RESEND_API_KEY)
}

export function emailFromAddress(): string {
  return process.env.EMAIL_FROM?.trim() || 'Dream Realm <no-reply@dream-realm.com>'
}

export function hashResetToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function createResetToken(): string {
  return randomBytes(RESET_TOKEN_BYTES).toString('base64url')
}

export function resetLink(token: string): string {
  return `${appUrl().replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(token)}`
}

export function sessionPredatesPasswordChange(
  tokenPasswordChangedAt: string | null | undefined,
  userPasswordChangedAt: string | null,
): boolean {
  return (tokenPasswordChangedAt ?? null) !== (userPasswordChangedAt ?? null)
}

function hashKey(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export async function sendPasswordResetEmail(to: string, link: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error(RESET_UNAVAILABLE_MESSAGE)

  const subject = 'Reset your Dream Realm password'
  const text = [
    'Dream Realm',
    '',
    'Use this link to choose a new password. It expires in 1 hour and can be used once.',
    link,
    '',
    'If you did not ask for this, you can ignore this email.',
  ].join('\n')
  const html = `
    <div style="font-family:Georgia,serif;color:#1a1a1a;line-height:1.6">
      <p style="color:#8a7344;letter-spacing:0.08em;text-transform:uppercase;font-size:13px">Dream Realm</p>
      <p>Use this link to choose a new password. It expires in 1 hour and can be used once.</p>
      <p><a href="${link}" style="color:#8a7344">Reset password</a></p>
      <p>If you did not ask for this, you can ignore this email.</p>
    </div>
  `.trim()

  let sent = false
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: emailFromAddress(),
        to: [to],
        subject,
        html,
        text,
      }),
    })
    sent = response.ok
  } finally {
    const { logEmailSend } = await import('./email-log')
    await logEmailSend({ type: 'password-reset', success: sent, recipient: to })
  }
  if (!sent) {
    throw new Error('Could not send the reset email.')
  }
}

export async function requestPasswordReset(input: {
  email: string
  ip: string
  sendEmail?: (to: string, link: string) => Promise<void>
  now?: Date
}): Promise<{ ok: true; message: string } | { ok: false; error: string; status: number }> {
  if (!passwordResetAvailable() && !input.sendEmail) {
    return { ok: false, error: RESET_UNAVAILABLE_MESSAGE, status: 503 }
  }

  const email = input.email.trim().toLowerCase()
  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Please enter an email address.', status: 400 }
  }

  const now = input.now ?? new Date()
  const emailKey = hashKey(email)
  const ipKey = hashKey(input.ip || 'unknown')
  const since = new Date(now.getTime() - RESET_TTL_MS).toISOString()
  const [emailCount, ipCount] = await Promise.all([
    countPasswordResetAttempts({ emailKey, since }),
    countPasswordResetAttempts({ ipKey, since }),
  ])
  if (emailCount >= RESET_RATE_LIMIT || ipCount >= RESET_RATE_LIMIT) {
    return { ok: false, error: RESET_RATE_LIMIT_MESSAGE, status: 429 }
  }

  await recordPasswordResetAttempt({
    id: createId('pra_'),
    emailKey,
    ipKey,
    createdAt: now.toISOString(),
  })

  const user = await findUserByEmail(email)
  if (!user) {
    return { ok: true, message: RESET_GENERIC_MESSAGE }
  }

  const token = createResetToken()
  await replacePasswordResetToken({
    id: createId('prt_'),
    userId: user.id,
    tokenHash: hashResetToken(token),
    expiresAt: new Date(now.getTime() + RESET_TTL_MS).toISOString(),
    createdAt: now.toISOString(),
  })

  try {
    await (input.sendEmail ?? sendPasswordResetEmail)(user.email, resetLink(token))
  } catch {
    // Keep the public response generic. Do not log the token or API key.
  }

  return { ok: true, message: RESET_GENERIC_MESSAGE }
}

export async function resetPasswordWithToken(input: {
  token: string
  password: string
  now?: Date
}): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  const token = input.token.trim()
  const password = input.password
  if (!token) return { ok: false, error: 'This reset link is invalid or has expired.', status: 400 }
  if (!password || password.length < 8) {
    return { ok: false, error: 'Please enter a password of at least 8 characters.', status: 400 }
  }

  const userId = await consumePasswordResetToken(hashResetToken(token), (input.now ?? new Date()).toISOString())
  if (!userId) {
    return { ok: false, error: 'This reset link is invalid or has expired.', status: 400 }
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const changedAt = (input.now ?? new Date()).toISOString()
  await updateUser(userId, { passwordHash, passwordChangedAt: changedAt })
  return { ok: true }
}
