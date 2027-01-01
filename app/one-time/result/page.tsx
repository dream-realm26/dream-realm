import { StoredResultLoader } from '@/components/owner/ResultViews'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('One-time Dream Mapping result', 'Your one-time Dream Mapping result.')

export const dynamic = 'force-dynamic'

export default function OneTimeResultPage() {
  return (
    <div className="owner-page">
      <OwnerHeader logoHref="/" />
      <StoredResultLoader kind="one-time" />
      <OwnerFooter />
    </div>
  )
}
