import {
  chicagoPeriodStart,
  EMAIL_USAGE_ALERT_TEXT,
  EMAIL_USAGE_DAILY_ALERT,
  EMAIL_USAGE_MONTHLY_ALERT,
  emailUsageAlert,
  RESEND_FREE_DAILY_LIMIT,
  RESEND_FREE_MONTHLY_LIMIT,
} from '../lib/email-usage.ts'
import { countSuccessfulEmailsSince, recordEmailSend } from '../lib/store.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

assert(RESEND_FREE_DAILY_LIMIT === 100, 'Daily Resend free limit must stay 100')
assert(RESEND_FREE_MONTHLY_LIMIT === 3000, 'Monthly Resend free limit must stay 3000')
assert(EMAIL_USAGE_DAILY_ALERT === 75, 'Daily alert threshold must stay 75')
assert(EMAIL_USAGE_MONTHLY_ALERT === 2500, 'Monthly alert threshold must stay 2500')
assert(!emailUsageAlert(75, 2500), 'Alert must wait until a count is over the threshold')
assert(emailUsageAlert(76, 0), 'Alert must show when today is over 75')
assert(emailUsageAlert(0, 2501), 'Alert must show when the month is over 2500')
assert(EMAIL_USAGE_ALERT_TEXT.includes('$20/mo'), 'Alert text must name the paid plan price')
assert(!EMAIL_USAGE_ALERT_TEXT.toLowerCase().includes('interpretation'), 'Alert text must not use interpretation')

const winter = new Date('2027-01-02T08:30:00.000Z')
const dayStart = chicagoPeriodStart(winter, 'day')
const monthStart = chicagoPeriodStart(winter, 'month')
assert(dayStart.toISOString() === '2027-01-02T06:00:00.000Z', `Chicago day start was ${dayStart.toISOString()}`)
assert(monthStart.toISOString() === '2027-01-01T06:00:00.000Z', `Chicago month start was ${monthStart.toISOString()}`)

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')
const before = await countSuccessfulEmailsSince(chicagoPeriodStart(new Date(), 'day'))
await recordEmailSend({
  id: `eml_test_${Date.now()}`,
  emailType: 'password-reset',
  success: true,
  recipientHash: 'abc',
})
await recordEmailSend({
  id: `eml_fail_${Date.now()}`,
  emailType: 'dream-image',
  success: false,
  recipientHash: 'abc',
})
const after = await countSuccessfulEmailsSince(chicagoPeriodStart(new Date(), 'day'))
assert(after === before + 1, 'Only successful sends should count toward usage')

console.log('Email usage limits, Chicago periods, and send counts passed')
process.exit(0)
