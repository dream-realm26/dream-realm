import { getCurrentUser } from '@/lib/session'
import { Providers } from './Providers'
import { MemberSidebar } from './MemberSidebar'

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
      <div className="sidebar-shell">
        <MemberSidebar active={active} plan={user?.effectivePlan ?? 'none'} signedIn={Boolean(user)} />
        <main className="sidebar-main">{children}</main>
      </div>
    </Providers>
  )
}
