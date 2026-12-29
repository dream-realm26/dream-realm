import type { ReactNode } from 'react'
import Link from 'next/link'
import { OwnerHeader } from './OwnerHeader'
import { OwnerFooter } from './SiteChrome'

export function LegalPlaceholder({ children }: { children: string }) {
  return <span className="legal-placeholder">{children}</span>
}

export function LegalPage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <article className="legal-doc">
        <p className="legal-kicker">Dream Realm</p>
        <h1>{title}</h1>
        <p className="legal-effective">
          Effective date: <LegalPlaceholder>[EFFECTIVE DATE]</LegalPlaceholder>
        </p>
        {children}
        <p className="legal-crosslink">
          See also the{' '}
          {title === 'Privacy Policy' ? (
            <Link href="/terms" className="list-link">
              Terms of Service
            </Link>
          ) : (
            <Link href="/privacy" className="list-link">
              Privacy Policy
            </Link>
          )}
          .
        </p>
      </article>
      <OwnerFooter />
    </div>
  )
}
