import { DreamImagesLive } from '@/components/owner/DreamImagesLive'
import { dreamImageCreditsOpen } from '@/lib/dream-image-credits'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata(
  'Dream Images',
  'Dream Image credit packs are a separate one-time add-on, not part of a monthly or yearly subscription.',
)

export default function DreamImagesPage() {
  return <DreamImagesLive creditsOpen={dreamImageCreditsOpen()} />
}
