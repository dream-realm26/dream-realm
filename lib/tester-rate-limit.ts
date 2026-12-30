import { createHash } from 'crypto'
import { createId } from './ids'
import { countTesterCodeAttempts, recordTesterCodeAttempt } from './store'

export const TESTER_CODE_FAIL_LIMIT = 8
export const TESTER_CODE_FAIL_WINDOW_MS = 60 * 60 * 1000
export const TESTER_CODE_RATE_LIMIT_MESSAGE = 'Please wait a while before trying another tester code.'

function ipKey(ip: string): string {
  return createHash('sha256').update(ip || 'unknown').digest('hex')
}

export async function testerCodeRateLimited(ip: string, now = new Date()): Promise<boolean> {
  const since = new Date(now.getTime() - TESTER_CODE_FAIL_WINDOW_MS).toISOString()
  return (await countTesterCodeAttempts(ipKey(ip), since)) >= TESTER_CODE_FAIL_LIMIT
}

export async function recordFailedTesterCodeAttempt(ip: string, now = new Date()): Promise<void> {
  await recordTesterCodeAttempt({
    id: createId('tca_'),
    ipKey: ipKey(ip),
    createdAt: now.toISOString(),
  })
}
