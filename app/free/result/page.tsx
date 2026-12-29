import { StoredResultLoader } from '@/components/owner/ResultViews'
import { OwnerFooter, OwnerHeader } from '@/components/owner/SiteChrome'

export default function FreeResultPage() {
  return (
    <div className="owner-page">
      <OwnerHeader logoHref="/" />
      <StoredResultLoader kind="free" />
      <OwnerFooter />
    </div>
  )
}
