export type LimitPeriod = 'day' | 'month' | 'once'

export type AiLimits = {
  dreamTextMax: number
  requestBodyMaxBytes: number
  imageMonthly: number
  interpretFreeDaily: number
  interpretSeekerMonthly: number
  interpretDiscipleMonthly: number
  interpretOneTime: number
  rateInterpretPerMinute: number
  rateImagePerMinute: number
}

function envInt(name: string, fallback: number): number {
  const raw = process.env[name]
  if (raw == null || raw.trim() === '') return fallback
  const value = Number(raw)
  if (!Number.isFinite(value) || value < 0) return fallback
  return Math.floor(value)
}

export function getAiLimits(): AiLimits {
  return {
    dreamTextMax: envInt('LIMIT_DREAM_TEXT_MAX', 4000),
    requestBodyMaxBytes: envInt('LIMIT_REQUEST_BODY_BYTES', 20000),
    imageMonthly: envInt('LIMIT_IMAGE_MONTHLY', 10),
    interpretFreeDaily: envInt('LIMIT_INTERPRET_FREE_DAILY', 3),
    interpretSeekerMonthly: envInt('LIMIT_INTERPRET_SEEKER_MONTHLY', 30),
    interpretDiscipleMonthly: envInt('LIMIT_INTERPRET_DISCIPLE_MONTHLY', 60),
    interpretOneTime: envInt('LIMIT_INTERPRET_ONETIME', 1),
    rateInterpretPerMinute: envInt('RATE_LIMIT_INTERPRET_PER_MINUTE', 5),
    rateImagePerMinute: envInt('RATE_LIMIT_IMAGE_PER_MINUTE', 3),
  }
}

export function utcDayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10)
}

export function utcMonthKey(now = new Date()): string {
  return now.toISOString().slice(0, 7)
}

export function utcMinuteKey(now = new Date()): string {
  return now.toISOString().slice(0, 16)
}

export function nextUtcDay(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1))
}

export function nextUtcMonth(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
}

export function formatResetDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function monthlyImageLimitMessage(limit: number, now = new Date()): string {
  return `You've used all ${limit} dream images for this month, which resets on ${formatResetDate(nextUtcMonth(now))}.`
}

export function monthlyInterpretLimitMessage(planLabel: string, limit: number, now = new Date()): string {
  return `You've used all ${limit} ${planLabel} interpretations for this month, which resets on ${formatResetDate(nextUtcMonth(now))}.`
}

export function dailyFreeLimitMessage(limit: number, now = new Date()): string {
  return `You've used all ${limit} free interpretations for today, which resets on ${formatResetDate(nextUtcDay(now))}.`
}

export function oneTimeUsedMessage(): string {
  return 'This one-time report has already been used. The $20 purchase covers one Disciple interpretation.'
}

export function rateLimitMessage(kind: 'interpretation' | 'dream image'): string {
  return `Please wait a minute before requesting another ${kind}.`
}

export function inFlightMessage(): string {
  return 'This request is already being processed. Please wait for it to finish.'
}

export function emptyDreamMessage(): string {
  return 'Please describe your dream.'
}

export function dreamTooLongMessage(max: number): string {
  return `Please keep your dream under ${max} characters.`
}

export function payloadTooLargeMessage(): string {
  return 'That request is too large. Please shorten your dream and try again.'
}
