import Link from 'next/link'
import { SignOutButton } from './SignOutButton'

export function OwnerFooter() {
  return (
    <footer className="owner-footer">
      © 2026 Dream Realm. All rights reserved. &nbsp;|&nbsp; Grounded in Scripture. Led by the Spirit.
    </footer>
  )
}

export function OwnerHeader({ back = true, logoHref = '/page2' }: { back?: boolean; logoHref?: string }) {
  return (
    <header className="owner-header">
      <Link href={logoHref} className="owner-logo">
        Dream Realm<span>BIBLICAL DREAM INTERPRETATION</span>
      </Link>
      {back ? (
        <nav>
          <Link href="/page2">Back</Link>
        </nav>
      ) : null}
    </header>
  )
}

const NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dreams', label: 'My Dreams' },
  { href: '/interpretations', label: 'Interpretations' },
  { href: '/journal', label: 'Journal' },
  { href: '/scripture', label: 'Scripture Index' },
  { href: '/account', label: 'Account' },
]

export function MemberSidebar({ active }: { active: string }) {
  return (
    <aside className="sidebar">
      <div className="logo-area">
        <div className="crescent">☽</div>
        <h1>DREAM REALM</h1>
        <span>BIBLICAL DREAM INTERPRETATION</span>
      </div>
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`nav-item${active === item.href ? ' active' : ''}`}
        >
          {item.label}
        </Link>
      ))}
      <SignOutButton />
      <div className="sidebar-quote">
        “For God speaks in one way, and in two, though man does not perceive it.”
        <br />— Job 33:14
      </div>
    </aside>
  )
}
