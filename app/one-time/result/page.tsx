import { StoredResultLoader } from '@/components/owner/ResultViews'
import { OwnerFooter, OwnerHeader } from '@/components/owner/SiteChrome'

export default function OneTimeResultPage() {
  return (
    <div className="owner-page">
      <OwnerHeader logoHref="/" />
      <StoredResultLoader kind="one-time" />
      <OwnerFooter />
    </div>
  )
}
