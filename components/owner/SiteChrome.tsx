import Link from 'next/link'

export function OwnerFooter() {
  return (
    <footer className="owner-footer">
      © {new Date().getFullYear()} Dream Realm. All rights reserved. &nbsp;|&nbsp; Grounded in Scripture. Led by the Spirit.
      <div className="owner-footer-links">
        <Link href="/about">About</Link>
        &nbsp;·&nbsp;
        <Link href="/about#sources">Sources</Link>
        &nbsp;·&nbsp;
        <Link href="/shared-dreams">Shared Dreams</Link>
        &nbsp;·&nbsp;
        <Link href="/help">Help</Link>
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
