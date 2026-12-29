import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { SignOutButton } from './SignOutButton'

export function OwnerFooter() {
  return (
    <footer className="owner-footer">
      © 2026 Dream Realm. All rights reserved. &nbsp;|&nbsp; Grounded in Scripture. Led by the Spirit.
    </footer>
  )
}

export async function OwnerHeader({ back = true }: { back?: boolean }) {
  const user = await getCurrentUser()

  return (
    <header className="owner-header">
      <Link href="/page2" className="owner-logo">
        Dream Realm<span>BIBLICAL DREAM INTERPRETATION</span>
      </Link>
      <nav>
        {back ? <Link href="/page2">Back</Link> : null}
        {user ? (
          <Link href="/dashboard">Dashboard</Link>
        ) : (
          <>
            <Link href="/sign-in">Sign In</Link>
            <Link href="/sign-up">Sign Up</Link>
          </>
        )}
      </nav>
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
