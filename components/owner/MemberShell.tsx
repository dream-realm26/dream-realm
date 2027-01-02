import { getCurrentUser } from '@/lib/session'
import { Providers } from './Providers'
import { MemberSidebar } from './MemberSidebar'
import { SiteHeader } from './SiteHeader'
import { OwnerFooter } from './SiteChrome'

export async function MemberShell({
  active,
  children,
}: {
  active: string
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  return (
    <Providers>
      <div className="site-frame">
        <div className="member-desktop-header">
          <SiteHeader signedIn={Boolean(user)} />
        </div>
        <div className="sidebar-shell">
          <MemberSidebar active={active} plan={user?.effectivePlan ?? 'none'} signedIn={Boolean(user)} />
          <main className="sidebar-main">{children}</main>
        </div>
        <div className="member-desktop-footer">
          <OwnerFooter />
        </div>
      </div>
    </Providers>
  )
}
