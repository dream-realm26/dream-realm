/**
 * Dream Images on/off switch.
 *
 * Default is OFF. Signed-in members see a disabled
 * "Create Dream Image — Coming soon" button, and POST /api/dream-image
 * returns a coming-soon response without calling the image model.
 * Credit packs stay closed while this flag is off.
 *
 * To turn Dream Images back on after AI Gateway credits are added:
 * 1. Set DREAM_IMAGES_ENABLED to true below, or
 * 2. Set the environment variable DREAM_IMAGES_ENABLED=true
 * Then redeploy.
 */
export const DREAM_IMAGES_ENABLED = false

export const DREAM_IMAGES_COMING_SOON = 'Dream Images are coming soon.'

export const DREAM_IMAGES_COMING_SOON_BUTTON = 'Create Dream Image — Coming soon'

export function isDreamImagesEnabled(): boolean {
  const raw = process.env.DREAM_IMAGES_ENABLED?.trim().toLowerCase()
  if (raw === 'true' || raw === '1' || raw === 'on' || raw === 'yes') return true
  if (raw === 'false' || raw === '0' || raw === 'off' || raw === 'no') return false
  return DREAM_IMAGES_ENABLED
}
