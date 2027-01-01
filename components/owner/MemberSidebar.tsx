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

export function MemberSidebar({ active, plan }: { active: string; plan: Plan }) {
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
    </aside>
  )
}
