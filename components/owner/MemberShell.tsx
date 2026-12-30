import { Providers } from './Providers'
import { MemberSidebar } from './SiteChrome'

export function MemberShell({
  active,
  children,
}: {
  active: string
  children: React.ReactNode
}) {
  return (
    <Providers>
      <div className="sidebar-shell">
        <MemberSidebar active={active} />
        <main className="sidebar-main">{children}</main>
      </div>
    </Providers>
  )
}
