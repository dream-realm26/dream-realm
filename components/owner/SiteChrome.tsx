import Link from 'next/link'
import { SignOutButton } from './SignOutButton'

export function OwnerFooter() {
  return (
    <footer className="owner-footer">
      © 2026 Dream Realm. All rights reserved. &nbsp;|&nbsp; Grounded in Scripture. Led by the Spirit.
      <div className="owner-footer-links">
        <Link href="/about">About</Link>
        &nbsp;·&nbsp;
        <Link href="/testimonies">Stories</Link>
        &nbsp;·&nbsp;
        <Link href="/about#faq">FAQ</Link>
        &nbsp;·&nbsp;
        <Link href="/privacy">Privacy Policy</Link>
        &nbsp;·&nbsp;
        <Link href="/terms">Terms of Service</Link>
      </div>
    </footer>
  )
}

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/page2', label: 'Plans' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/journal', label: 'Journal' },
  { href: '/readings', label: 'Dream Readings' },
  { href: '/scripture', label: 'Scripture Index' },
  { href: '/account', label: 'Account' },
]

export function MemberSidebar({ active }: { active: string }) {
  return (
    <aside className="sidebar">
      <Link href="/" className="logo-area">
        <div className="crescent">☽</div>
        <h1>DREAM REALM</h1>
        <span>BIBLICAL DREAM INTERPRETATION</span>
      </Link>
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
      <div className="sidebar-legal">
        <Link href="/about">About</Link>
        <br />
        <Link href="/testimonies">Stories</Link>
        <br />
        <Link href="/about#faq">FAQ</Link>
        <br />
        <Link href="/privacy">Privacy Policy</Link>
        <br />
        <Link href="/terms">Terms of Service</Link>
      </div>
      <div className="sidebar-quote">
        “For God speaks in one way, and in two, though man does not perceive it.”
        <br />— Job 33:14
      </div>
    </aside>
  )
}
