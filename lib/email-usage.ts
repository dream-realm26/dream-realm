export const EMAIL_USAGE_TIME_ZONE = 'America/Chicago'

export const RESEND_FREE_DAILY_LIMIT = 100
export const RESEND_FREE_MONTHLY_LIMIT = 3000
export const EMAIL_USAGE_DAILY_ALERT = 75
export const EMAIL_USAGE_MONTHLY_ALERT = 2500

export const EMAIL_USAGE_ALERT_TEXT =
  'Email limits are close. Resend’s paid plan ($20/mo) may be needed soon.'

export type EmailSendType = 'password-reset' | 'one-time-report' | 'dream-image'

export function emailUsageAlert(today: number, month: number): boolean {
  return today > EMAIL_USAGE_DAILY_ALERT || month > EMAIL_USAGE_MONTHLY_ALERT
}

function zonedParts(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  return {
    year: value('year'),
    month: value('month'),
    day: value('day'),
    hour: value('hour'),
    minute: value('minute'),
    second: value('second'),
  }
}

/** UTC instant of local midnight for the Chicago calendar day or month that contains `now`. */
export function chicagoPeriodStart(now: Date, unit: 'day' | 'month'): Date {
  const parts = zonedParts(now, EMAIL_USAGE_TIME_ZONE)
  const day = unit === 'month' ? 1 : parts.day
  let guess = Date.UTC(parts.year, parts.month - 1, day, 0, 0, 0)
  for (let i = 0; i < 4; i += 1) {
    const shown = zonedParts(new Date(guess), EMAIL_USAGE_TIME_ZONE)
    const shownUtc = Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute, shown.second)
    const wantedUtc = Date.UTC(parts.year, parts.month - 1, day, 0, 0, 0)
    guess += wantedUtc - shownUtc
  }
  return new Date(guess)
}
