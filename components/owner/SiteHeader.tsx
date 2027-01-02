import Link from 'next/link'

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="site-header">
      <Link href="/" className="site-logo">
        <span className="site-logo-crescent" aria-hidden="true">
          ☽
        </span>
        <span className="site-logo-text">
          <span className="site-logo-name">DREAM REALM</span>
          <span className="site-logo-sub">BIBLICAL DREAM MAPPING</span>
        </span>
      </Link>
      <nav className="site-header-nav" aria-label="Site">
        <Link href="/">Home</Link>
        <Link href="/page2">Plans</Link>
        <Link href="/about">About</Link>
        <Link href="/help">Help</Link>
        {signedIn ? (
          <Link href="/account" className="site-account-btn">
            Account
          </Link>
        ) : (
          <>
            <Link href="/sign-in">Sign In</Link>
            <Link href="/sign-up" className="site-account-btn">
              Sign Up
            </Link>
          </>
        )}
      </nav>
    </header>
  )
}
