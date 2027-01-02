import { readFileSync } from 'node:fs'
import {
  DREAM_IMAGES_COMING_SOON,
  DREAM_IMAGES_COMING_SOON_BUTTON,
  DREAM_IMAGES_ENABLED,
  isDreamImagesEnabled,
} from '../lib/dream-images.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

assert(DREAM_IMAGES_ENABLED === false, 'Dream Images must default to off')
assert(isDreamImagesEnabled() === false, 'Dream Images must stay off unless the env override is true')
assert(
  DREAM_IMAGES_COMING_SOON_BUTTON === 'Create Dream Image — Coming soon',
  'Disabled button label must say Coming soon',
)
assert(
  DREAM_IMAGES_COMING_SOON === 'Dream Images are coming soon.',
  'Quota line must be replaced with the coming-soon message',
)

const studio = readFileSync(new URL('../components/owner/DreamImageStudio.tsx', import.meta.url), 'utf8')
assert(studio.includes('DREAM_IMAGES_COMING_SOON_BUTTON'), 'Dream Images page must use the Coming soon button label')
assert(studio.includes('dream-image-coming-soon'), 'Dream Images page must style the disabled Coming soon button')
assert(studio.includes('aria-disabled="true"'), 'Coming soon button must be aria-disabled')
assert(studio.includes('if (!creditsOpen || !canUse) return'), 'Coming soon button must not start image creation')
assert(studio.includes('/api/dream-image'), 'Signed-in image creation must reuse the existing API')
assert(studio.includes('/api/one-time/dream-image'), 'One-time image creation must reuse the existing API')

const views = readFileSync(new URL('../components/owner/ResultViews.tsx', import.meta.url), 'utf8')
assert(!views.includes('Create Dream Image'), 'Mapping results must not include the Dream Image generator')
assert(!views.includes('dream-image-box'), 'Mapping results must not include the Dream Image block')

const account = readFileSync(new URL('../components/owner/AccountClient.tsx', import.meta.url), 'utf8')
assert(!account.includes('Dream Image'), 'Account must not include Dream Image controls')

const route = readFileSync(new URL('../app/api/dream-image/route.ts', import.meta.url), 'utf8')
assert(route.includes('isDreamImagesEnabled()'), 'Dream image API must check the on/off switch')
assert(route.includes('DREAM_IMAGES_COMING_SOON'), 'Dream image API must return the coming-soon message')

console.log('Dream Images default off, Coming soon UI, and API guard passed')
