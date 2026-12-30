import { randomBytes } from 'crypto'
import type { Plan } from './types'

export const TESTER_ACCESS_DAYS = 14

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export type TesterCodeRecord = {
  id: string
  code: string
  label: string
  maxRedemptions: number
  revoked: boolean
  createdAt: string
}

export type TesterRedemptionRecord = {
  id: string
  codeId: string
  userId: string
  email: string
  redeemedAt: string
  expiresAt: string
}

export type TesterGrant = {
  code: string
  expiresAt: string
}

export function generateTesterCode(): string {
  const chars = Array.from(randomBytes(8), (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length])
  return `DREAM-${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`
}

export function normalizeTesterCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '')
}

export function testerGrantActive(grant: TesterGrant | null, now = new Date()): boolean {
  if (!grant) return false
  return new Date(grant.expiresAt).getTime() > now.getTime()
}

export function effectivePlan(paidPlan: Plan, grantActive: boolean): Plan {
  if (paidPlan === 'disciple' || grantActive) return 'disciple'
  return paidPlan
}

export function interpretationPath(plan: Plan): '/disciple' | '/seeker' | null {
  if (plan === 'disciple') return '/disciple'
  if (plan === 'seeker') return '/seeker'
  return null
}

export function testerExpiry(redeemedAt = new Date()): Date {
  return new Date(redeemedAt.getTime() + TESTER_ACCESS_DAYS * 24 * 60 * 60 * 1000)
}
