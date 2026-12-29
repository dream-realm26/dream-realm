import { AccountClient } from '@/components/owner/AccountClient'
import { Providers } from '@/components/owner/Providers'
import { MemberSidebar } from '@/components/owner/SiteChrome'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'


export const dynamic = 'force-dynamic'
export default async function AccountPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery('/account', searchParams))
  return (
    <Providers>
      <div className="sidebar-shell">
        <MemberSidebar active="/account" />
        <main className="sidebar-main">
          <AccountClient email={user.email} name={user.name} plan={user.plan} marketingOptIn={user.marketingOptIn} />
        </main>
      </div>
    </Providers>
  )
}
