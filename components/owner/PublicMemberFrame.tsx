'use client'

import { useEffect, useState } from 'react'
import { MemberSidebar } from './MemberSidebar'
import { Providers } from './Providers'
import { SiteHeader } from './SiteHeader'
import { OwnerFooter } from './SiteChrome'

type Me = {
  signedIn: boolean
  effectivePlan?: string
  owner?: boolean
}

export function PublicMemberFrame({
  active,
  children,
}: {
  active: string
  children: React.ReactNode
}) {
  const [me, setMe] = useState<Me | null>(null)

  useEffect(() => {
    let cancelled = false
    void fetch('/api/me')
      .then((res) => res.json())
      .then((data: Me) => {
        if (!cancelled) setMe(data)
      })
      .catch(() => {
        if (!cancelled) setMe({ signedIn: false })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const member = me?.effectivePlan === 'seeker' || me?.effectivePlan === 'disciple'
  if (member) {
    return (
      <Providers>
        <div className="site-frame">
          <div className="member-desktop-header">
            <SiteHeader signedIn />
          </div>
          <div className="sidebar-shell">
            <MemberSidebar
              active={active}
              plan={me?.effectivePlan === 'disciple' ? 'disciple' : 'seeker'}
              signedIn
              showAdmin={Boolean(me?.owner)}
            />
            <main className="sidebar-main">{children}</main>
          </div>
          <div className="member-desktop-footer">
            <OwnerFooter />
          </div>
        </div>
      </Providers>
    )
  }

  return (
    <div className="owner-page">
      <SiteHeader signedIn={Boolean(me?.signedIn)} />
      {children}
      <OwnerFooter />
    </div>
  )
}
