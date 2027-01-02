import { isDreamImagesEnabled } from './dream-images'

export type DreamImagePackId = 'pack-5' | 'pack-12' | 'pack-30'

export type DreamImagePack = {
  id: DreamImagePackId
  credits: number
  amountCents: number
  label: string
}

export const DREAM_IMAGE_PACKS: DreamImagePack[] = [
  { id: 'pack-5', credits: 5, amountCents: 400, label: '5 images for $4' },
  { id: 'pack-12', credits: 12, amountCents: 800, label: '12 images for $8' },
  { id: 'pack-30', credits: 30, amountCents: 1500, label: '30 images for $15' },
]

export const ONE_TIME_DREAM_IMAGE_ADDON = {
  credits: 5,
  amountCents: 400,
  label: 'Add 5 Dream Images for $4',
}

export const DREAM_IMAGE_PLANS_LINE =
  'Dream Images (coming soon): a separate one-time add-on, not part of the Seeker or Disciple monthly or yearly subscription. Credit packs: 5 for $4, 12 for $8, 30 for $15. One credit makes one image. Credits do not expire, and packs never renew automatically. Seeker and Disciple images are saved with your dreams. Free and one-time images are emailed to you and not stored.'

export const DREAM_IMAGE_RESULT_SUMMARY =
  'Dream Images are a separate add-on, not included in your plan. Packs: 5 for $4 · 12 for $8 · 30 for $15.'

export function dreamImageCreditBalanceLabel(credits: number): string {
  return `You have ${credits} ${credits === 1 ? 'credit' : 'credits'}.`
}

export const DREAM_IMAGE_UNSAVED_NOTICE =
  "This image won't be saved. It will appear here to download and will also be emailed to you."

export const DREAM_IMAGE_LEAVE_WARNING = 'Download your Dream Image before leaving this page. It will not be saved here.'

export const DREAM_IMAGE_EMAIL_FAILED =
  'The Dream Image could not be emailed. You can still download it from this page.'

export const ONE_TIME_CREDITS_ACCOUNT_PROMPT =
  'Create a free account with the same email to hold any unused Dream Image credits.'

export function canBuyDreamImageCredits(plan: string | null | undefined): boolean {
  return plan === 'none' || plan === 'seeker' || plan === 'disciple'
}

export function savesDreamImages(plan: string | null | undefined): boolean {
  return plan === 'seeker' || plan === 'disciple'
}

export const DREAM_IMAGE_CREDITS_COMING_SOON = 'Buy credits — Coming soon'

export const DREAM_IMAGE_NO_CREDITS = 'You have no Dream Image credits left. Buy a credit pack to create another image.'

export function dreamImagePack(id: unknown): DreamImagePack | null {
  return DREAM_IMAGE_PACKS.find((pack) => pack.id === id) ?? null
}

export function dreamImageCreditsOpen(): boolean {
  return isDreamImagesEnabled()
}

export function formatDreamImageRevenue(cents: number): string {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`
}
