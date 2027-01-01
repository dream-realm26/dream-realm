import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { TesterCodesClient } from '@/components/owner/TesterCodesClient'
import { pageMetadata } from '@/lib/page-metadata'
import { requireOwner } from '@/lib/require-owner'
import { listTesterCodes } from '@/lib/store'

export const metadata = pageMetadata('Tester codes', 'Owner tools for tester codes.')

export const dynamic = 'force-dynamic'

export default async function TesterCodesPage() {
  await requireOwner('/owner/tester-codes')
  const codes = await listTesterCodes()

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="owner-container">
        <h1 className="page-title">Tester codes</h1>
        <p className="lead">Create a code for a pre-launch tester. Each redemption lasts 14 days.</p>
        <TesterCodesClient initialCodes={codes} />
      </div>
      <OwnerFooter />
    </div>
  )
}
