import { createHash } from 'node:crypto'
import { createId } from './ids'
import type { EmailSendType } from './email-usage'
import { recordEmailSend } from './store'

export function hashEmailRecipient(email: string): string {
  return createHash('sha256').update(email.trim().toLowerCase()).digest('hex')
}

export async function logEmailSend(input: {
  type: EmailSendType
  success: boolean
  recipient?: string
}): Promise<void> {
  try {
    await recordEmailSend({
      id: createId('eml_'),
      emailType: input.type,
      success: input.success,
      recipientHash: input.recipient ? hashEmailRecipient(input.recipient) : null,
    })
  } catch (error) {
    console.error('[dream-realm] email log failed', error)
  }
}
