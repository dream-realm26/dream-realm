import { Suspense } from 'react'
import { PlansPageClient } from '@/components/owner/PlansPageClient'
import { pageMetadata } from '@/lib/page-metadata'
import { dreamImageCreditsOpen } from '@/lib/dream-image-credits'
import { hasStripe } from '@/lib/stripe'

export const metadata = pageMetadata('Plans', 'Free, Seeker, Disciple, and one-time Dream Mapping plans.')

export default function Page2() {
  return (
    <Suspense>
      <PlansPageClient paymentsReady={hasStripe()} creditsOpen={dreamImageCreditsOpen()} />
    </Suspense>
  )
}
