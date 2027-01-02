'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import { interpretationPath } from '@/lib/tester'
import type { Plan } from '@/lib/types'
import { SignOutButton } from './SignOutButton'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/page2', label: 'Plans' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/journal', label: 'Journal' },
  { href: '/dream-mapping', label: 'Dream Mapping' },
  { href: '/scripture', label: 'Scripture Index' },
  { href: '/account', label: 'Account' },
  { href: '/help', label: 'Help' },
]

const MOBILE_DREAM_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dream-mapping', label: 'Dream Mapping' },
  { href: '/journal', label: 'Journal' },
  { href: '/scripture', label: 'Scripture Index' },
]

const MOBILE_SITE_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/page2', label: 'Plans' },
  { href: '/about', label: 'About' },
  { href: '/help', label: 'Help' },
]

const MOBILE_GUEST_LINKS = [
  { href: '/sign-in', label: 'Sign In' },
  { href: '/sign-up', label: 'Sign Up' },
]

function scrollChosenPageToTop(href: string) {
  if (href.includes('#')) return
  window.scrollTo(0, 0)
  document.querySelector('.sidebar-main')?.scrollTo(0, 0)
}

function LogoLink({ onNavigate }: { onNavigate: (href: string) => void }) {
  return (
    <Link href="/" className="logo-area" onClick={() => onNavigate('/')}>
      <div className="crescent">☽</div>
      <p className="logo-name">DREAM REALM</p>
      <span>BIBLICAL DREAM MAPPING</span>
    </Link>
  )
}

function MobileMenuRow({
  href,
  label,
  active,
  onNavigate,
}: {
  href: string
  label: string
  active: boolean
  onNavigate: (href: string) => void
}) {
  return (
    <Link
      href={href}
      className={`mobile-menu-row${active ? ' active' : ''}`}
      onClick={() => onNavigate(href)}
    >
      <span>{label}</span>
      <span className="mobile-menu-chevron" aria-hidden="true">
        ›
      </span>
    </Link>
  )
}

export function MemberSidebar({
  active,
  plan,
  signedIn,
}: {
  active: string
  plan: Plan
  signedIn: boolean
}) {
  const newReadingHref = interpretationPath(plan)
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()

  useEffect(() => {
    setMenuOpen(false)
    if (!window.location.hash) {
      window.scrollTo(0, 0)
      document.querySelector('.sidebar-main')?.scrollTo(0, 0)
    }
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  function onMenuNavigate(href: string) {
    setMenuOpen(false)
    scrollChosenPageToTop(href)
  }

  return (
    <aside className={`sidebar${menuOpen ? ' sidebar-open' : ''}`}>
      <div className="sidebar-mobile-bar">
        <LogoLink onNavigate={onMenuNavigate} />
        <button
          type="button"
          className="sidebar-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          Menu
        </button>
      </div>
      <div className="sidebar-panel" id={menuId}>
        <div className="sidebar-desktop-menu">
          <LogoLink onNavigate={onMenuNavigate} />
          <nav className="sidebar-nav" aria-label="Member">
            {NAV.map((item) => (
              <span key={item.href} className="sidebar-nav-group">
                <Link
                  href={item.href}
                  className={`nav-item${active === item.href ? ' active' : ''}`}
                  onClick={() => onMenuNavigate(item.href)}
                >
                  {item.label}
                </Link>
                {item.href === '/dream-mapping' && newReadingHref ? (
                  <Link
                    href={newReadingHref}
                    className={`nav-item${active === newReadingHref ? ' active' : ''}`}
                    onClick={() => onMenuNavigate(newReadingHref)}
                  >
                    New Mapping
                  </Link>
                ) : null}
              </span>
            ))}
            <SignOutButton onClick={() => setMenuOpen(false)} />
          </nav>
          <div className="sidebar-legal">
            <Link href="/about" onClick={() => onMenuNavigate('/about')}>About</Link>
            <br />
            <Link href="/shared-dreams" onClick={() => onMenuNavigate('/shared-dreams')}>Shared Dreams</Link>
            <br />
            <Link href="/help" onClick={() => onMenuNavigate('/help')}>Help</Link>
            <br />
            <Link href="/about#faq" onClick={() => onMenuNavigate('/about#faq')}>FAQ</Link>
            <br />
            <Link href="/privacy" onClick={() => onMenuNavigate('/privacy')}>Privacy Policy</Link>
            <br />
            <Link href="/terms" onClick={() => onMenuNavigate('/terms')}>Terms of Service</Link>
          </div>
          <div className="sidebar-quote">
            “For God speaks in one way, and in two, though man does not perceive it.”
            <br />— Job 33:14
          </div>
        </div>

        <div className="sidebar-mobile-menu">
          <LogoLink onNavigate={onMenuNavigate} />
          {signedIn && newReadingHref ? (
            <Link
              href={newReadingHref}
              className="mobile-menu-new"
              onClick={() => onMenuNavigate(newReadingHref)}
            >
              + New Mapping
            </Link>
          ) : null}
          <nav className="mobile-menu-nav" aria-label="Member">
            {signedIn ? (
              <>
                <p className="mobile-menu-label">YOUR DREAMS</p>
                {MOBILE_DREAM_LINKS.map((item) => (
                  <MobileMenuRow
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={active === item.href}
                    onNavigate={onMenuNavigate}
                  />
                ))}
              </>
            ) : null}
            <p className="mobile-menu-label">DREAM REALM</p>
            {MOBILE_SITE_LINKS.map((item) => (
              <MobileMenuRow
                key={item.href}
                href={item.href}
                label={item.label}
                active={active === item.href}
                onNavigate={onMenuNavigate}
              />
            ))}
            {signedIn ? (
              <MobileMenuRow
                href="/account"
                label="Account"
                active={active === '/account'}
                onNavigate={onMenuNavigate}
              />
            ) : (
              MOBILE_GUEST_LINKS.map((item) => (
                <MobileMenuRow
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={active === item.href}
                  onNavigate={onMenuNavigate}
                />
              ))
            )}
          </nav>
          {signedIn ? (
            <SignOutButton className="mobile-menu-signout" onClick={() => setMenuOpen(false)} />
          ) : null}
          <div className="mobile-menu-footer">
            <p>
              <Link href="/shared-dreams" onClick={() => onMenuNavigate('/shared-dreams')}>Shared Dreams</Link>
              <span aria-hidden="true"> · </span>
              <Link href="/about#faq" onClick={() => onMenuNavigate('/about#faq')}>FAQ</Link>
            </p>
            <p>
              <Link href="/privacy" onClick={() => onMenuNavigate('/privacy')}>Privacy Policy</Link>
              <span aria-hidden="true"> · </span>
              <Link href="/terms" onClick={() => onMenuNavigate('/terms')}>Terms of Service</Link>
            </p>
          </div>
          <p className="mobile-menu-quote">
            “For God speaketh once, yea twice, yet man perceiveth it not.” — Job 33:14
          </p>
        </div>
      </div>
    </aside>
  )
}
