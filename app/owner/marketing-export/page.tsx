import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { pageMetadata } from '@/lib/page-metadata'
import { requireOwner } from '@/lib/require-owner'
import { listMarketingOptIns } from '@/lib/store'

export const metadata = pageMetadata('Marketing opt-in export', 'Owner download of marketing opt-in accounts.')

export const dynamic = 'force-dynamic'

export default async function MarketingExportPage() {
  await requireOwner('/owner/marketing-export')
  const count = (await listMarketingOptIns()).length

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="owner-container">
        <h1 className="page-title">Marketing opt-in export</h1>
        <p className="lead">
          {count === 1 ? '1 account has' : `${count} accounts have`} opted in to marketing email.
        </p>
        <p className="marketing-export-actions">
          <a className="gold-btn" href="/api/owner/marketing-export">Download CSV</a>
        </p>
      </div>
      <OwnerFooter />
    </div>
  )
}
