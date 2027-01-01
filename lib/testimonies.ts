import { storyPlainText } from './story-mapping'
import type { DiscipleResult, DreamRecord, SeekerResult } from './types'

export type TestimonyStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn' | 'unpublished'
export type DisplayNameChoice = 'first' | 'initials' | 'anonymous'

export type TestimonyRecord = {
  id: string
  userId: string
  dreamId: string
  displayName: string
  displayChoice: DisplayNameChoice
  dreamText: string
  interpretationExcerpt: string
  whatHappened: string
  dreamDate: string
  readingDate: string
  status: TestimonyStatus
  consentAt: string
  createdAt: string
  updatedAt: string
  reviewedAt: string | null
}

export type PublicTestimony = {
  id: string
  displayName: string
  dreamText: string
  interpretationExcerpt: string
  whatHappened: string
  dreamDate: string
  readingDate: string
}

export const WHAT_HAPPENED_MAX = 4000
export const INTERPRETATION_EXCERPT_MAX = 1800

export const TESTIMONY_PUBLIC_NOTE =
  'These shared dreams are personal experiences. They are not predictions, and they are not advice.'

export function isDisplayNameChoice(value: unknown): value is DisplayNameChoice {
  return value === 'first' || value === 'initials' || value === 'anonymous'
}

export function isTestimonyStatus(value: unknown): value is TestimonyStatus {
  return (
    value === 'pending' ||
    value === 'approved' ||
    value === 'rejected' ||
    value === 'withdrawn' ||
    value === 'unpublished'
  )
}

/** Public label only. Never returns an email or a full account name. */
export function publicDisplayName(choice: DisplayNameChoice, accountName: string): string | null {
  if (choice === 'anonymous') return 'Anonymous'
  const parts = accountName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.length) return null
  if (choice === 'first') return parts[0] ?? null
  const initials = parts
    .map((part) => part[0]?.toUpperCase())
    .filter((letter): letter is string => Boolean(letter))
  if (!initials.length) return null
  return `${initials.join('.')}.`
}

export function shortenExcerpt(text: string, max = INTERPRETATION_EXCERPT_MAX): string {
  const trimmed = text.trim().replace(/\s+/g, ' ')
  if (trimmed.length <= max) return trimmed
  const slice = trimmed.slice(0, max)
  const lastSpace = slice.lastIndexOf(' ')
  return `${(lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trim()}…`
}

export function interpretationExcerpt(dream: DreamRecord): string {
  if (dream.tier === 'seeker') {
    return shortenExcerpt(storyPlainText(dream.result as SeekerResult))
  }
  return shortenExcerpt(storyPlainText(dream.result as DiscipleResult))
}

export function toPublicTestimony(record: TestimonyRecord): PublicTestimony {
  return {
    id: record.id,
    displayName: record.displayName,
    dreamText: record.dreamText,
    interpretationExcerpt: record.interpretationExcerpt,
    whatHappened: record.whatHappened,
    dreamDate: record.dreamDate,
    readingDate: record.readingDate,
  }
}

export function storyShareMailto(shareUrl: string): string {
  const subject = 'A dream I wanted to share with you'
  const body = [
    'I wanted to share a dream mapping with you.',
    '',
    'You can read it here:',
    shareUrl,
    '',
    'This link is private.',
  ].join('\n')
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
