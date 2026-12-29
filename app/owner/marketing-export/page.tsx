import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { isOwnerEmail } from '@/lib/marketing'
import { getCurrentUser } from '@/lib/session'
import { listMarketingOptIns } from '@/lib/store'

export const dynamic = 'force-dynamic'

export default async function MarketingExportPage() {
  const user = await getCurrentUser()
  const allowed = Boolean(user && isOwnerEmail(user.email))
  const count = allowed ? (await listMarketingOptIns()).length : 0

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="owner-container">
        <h1 className="page-title">Marketing opt-in export</h1>
        {allowed ? (
          <>
            <p className="lead">
              {count === 1 ? '1 account has' : `${count} accounts have`} opted in to marketing email.
            </p>
            <p className="marketing-export-actions">
              <a className="gold-btn" href="/api/owner/marketing-export">Download CSV</a>
            </p>
          </>
        ) : (
          <p className="lead">This page is only for the site owner.</p>
        )}
      </div>
      <OwnerFooter />
    </div>
  )
}
