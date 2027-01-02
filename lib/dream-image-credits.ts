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
  'Dream Images (coming soon): available to everyone as credit packs: 5 for $4, 12 for $8, 30 for $15.'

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
