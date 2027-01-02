import { StoredResultLoader } from '@/components/owner/ResultViews'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { dreamImageCreditsOpen } from '@/lib/dream-image-credits'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('Free Dream Mapping result', 'Your free Dream Mapping result.')

export const dynamic = 'force-dynamic'

export default function FreeResultPage() {
  return (
    <div className="owner-page">
      <OwnerHeader logoHref="/" />
      <StoredResultLoader kind="free" creditsOpen={dreamImageCreditsOpen()} />
      <OwnerFooter />
    </div>
  )
}
