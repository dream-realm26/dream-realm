import Link from 'next/link'

export function OwnerFooter() {
  return (
    <footer className="owner-footer">
      <div className="owner-footer-links">
        <Link href="/shared-dreams">Shared Dreams</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/about#faq">FAQ</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/privacy">Privacy Policy</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/terms">Terms of Service</Link>
      </div>
      <p className="owner-footer-quote">
        “For God speaketh once, yea twice, yet man perceiveth it not.” — Job 33:14
      </p>
    </footer>
  )
}
