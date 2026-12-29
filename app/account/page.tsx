import { AccountClient } from '@/components/owner/AccountClient'
import { Providers } from '@/components/owner/Providers'
import { MemberSidebar } from '@/components/owner/SiteChrome'
import { requireMember } from '@/lib/require-member'


export const dynamic = 'force-dynamic'
export default async function AccountPage() {
  const user = await requireMember()
  return (
    <Providers>
      <div className="sidebar-shell">
        <MemberSidebar active="/account" />
        <main className="sidebar-main">
          <AccountClient email={user.email} name={user.name} plan={user.plan} />
        </main>
      </div>
    </Providers>
  )
}
