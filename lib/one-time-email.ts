import { createHash } from 'crypto'
import { emailFromAddress } from './password-reset'
import {
  EMAIL_INVALID_MESSAGE,
  EMAIL_RATE_LIMIT_MESSAGE,
  EMAIL_SENT_MESSAGE,
  EMAIL_UNAVAILABLE_MESSAGE,
  MAPPING_EMAIL_PER_IP_DAY,
  MAPPING_EMAIL_PER_RESULT,
  isValidEmailAddress,
  mappingEmailHtml,
  mappingPlainText,
  parseOneTimeMappingPayload,
  type OneTimeMappingPayload,
} from './one-time-mapping'
import { utcDayKey } from './limits'
import { refundUsage, reserveUsage } from './usage'

export function mappingEmailAvailable(): boolean {
  return Boolean(process.env.RESEND_API_KEY)
}

export async function sendOneTimeMappingEmail(input: {
  to: string
  payload: OneTimeMappingPayload
  sendEmail?: (message: { to: string; subject: string; text: string; html: string }) => Promise<void>
}): Promise<void> {
  const subject = `Your Dream Mapping: ${input.payload.result.title}`.slice(0, 180)
  const text = mappingPlainText(input.payload)
  const html = mappingEmailHtml(input.payload)
  if (input.sendEmail) {
    await input.sendEmail({ to: input.to, subject, text, html })
    return
  }
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error(EMAIL_UNAVAILABLE_MESSAGE)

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
        to: [input.to],
        subject,
        html,
        text,
      }),
    })
    sent = response.ok
  } finally {
    const { logEmailSend } = await import('./email-log')
    await logEmailSend({ type: 'one-time-report', success: sent, recipient: input.to })
  }
  if (!sent) {
    throw new Error('Could not send the mapping email.')
  }
}

export async function requestOneTimeMappingEmail(input: {
  email: unknown
  payload: unknown
  sessionId: string
  ip: string
  sendEmail?: (message: { to: string; subject: string; text: string; html: string }) => Promise<void>
}): Promise<{ ok: true; message: string } | { ok: false; error: string; status: number }> {
  if (!mappingEmailAvailable() && !input.sendEmail) {
    return { ok: false, error: EMAIL_UNAVAILABLE_MESSAGE, status: 503 }
  }

  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  if (!isValidEmailAddress(email)) {
    return { ok: false, error: EMAIL_INVALID_MESSAGE, status: 400 }
  }

  const payload = parseOneTimeMappingPayload(input.payload)
  if (!payload) {
    return { ok: false, error: 'This mapping could not be emailed. Please download the PDF instead.', status: 400 }
  }

  const day = utcDayKey()
  const passKey = `pass:${hashKey(input.sessionId)}`
  const ipKey = `ip:${hashKey(input.ip || 'unknown')}`
  const passLimit = await reserveUsage(passKey, 'email_onetime', day, MAPPING_EMAIL_PER_RESULT)
  if (!passLimit.ok) return { ok: false, error: EMAIL_RATE_LIMIT_MESSAGE, status: 429 }
  const ipLimit = await reserveUsage(ipKey, 'email_onetime_ip', day, MAPPING_EMAIL_PER_IP_DAY)
  if (!ipLimit.ok) {
    await refundUsage(passKey, 'email_onetime', day)
    return { ok: false, error: EMAIL_RATE_LIMIT_MESSAGE, status: 429 }
  }

  try {
    await sendOneTimeMappingEmail({ to: email, payload, sendEmail: input.sendEmail })
  } catch {
    await refundUsage(passKey, 'email_onetime', day)
    await refundUsage(ipKey, 'email_onetime_ip', day)
    return { ok: false, error: 'The mapping email could not be sent just now. Please try again or download the PDF.', status: 503 }
  }

  return { ok: true, message: EMAIL_SENT_MESSAGE }
}

function hashKey(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 32)
}
