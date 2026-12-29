import { StoredResultLoader } from '@/components/owner/ResultViews'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'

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
