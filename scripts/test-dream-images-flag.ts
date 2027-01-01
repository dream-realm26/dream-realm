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
  DREAM_IMAGES_COMING_SOON === 'Dream Images are coming soon for Disciple members.',
  'Quota line must be replaced with the coming-soon Disciple message',
)

const views = readFileSync(new URL('../components/owner/ResultViews.tsx', import.meta.url), 'utf8')
assert(views.includes('DREAM_IMAGES_COMING_SOON_BUTTON'), 'Result view must use the Coming soon button label')
assert(views.includes('dream-image-coming-soon'), 'Result view must style the disabled Coming soon button')
assert(views.includes('aria-disabled="true"'), 'Coming soon button must be aria-disabled')
assert(views.includes('if (!dreamImagesEnabled || !dreamId) return'), 'Coming soon button must not start image creation')

const route = readFileSync(new URL('../app/api/dream-image/route.ts', import.meta.url), 'utf8')
assert(route.includes('isDreamImagesEnabled()'), 'Dream image API must check the on/off switch')
assert(route.includes('DREAM_IMAGES_COMING_SOON'), 'Dream image API must return the coming-soon message')

console.log('Dream Images default off, Coming soon UI, and API guard passed')
