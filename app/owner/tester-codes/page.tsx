import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { TesterCodesClient } from '@/components/owner/TesterCodesClient'
import { isOwnerEmail } from '@/lib/marketing'
import { getCurrentUser } from '@/lib/session'
import { listTesterCodes } from '@/lib/store'

export const dynamic = 'force-dynamic'

export default async function TesterCodesPage() {
  const user = await getCurrentUser()
  const allowed = Boolean(user && isOwnerEmail(user.email))
  const codes = allowed ? await listTesterCodes() : []

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="owner-container">
        <h1 className="page-title">Tester codes</h1>
        {allowed ? (
          <>
            <p className="lead">Create a code for a pre-launch tester. Each redemption lasts 14 days.</p>
            <TesterCodesClient initialCodes={codes} />
          </>
        ) : (
          <p className="lead">This page is only for the site owner.</p>
        )}
      </div>
      <OwnerFooter />
    </div>
  )
}
