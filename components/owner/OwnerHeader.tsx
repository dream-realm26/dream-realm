import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'

export async function OwnerHeader({ logoHref = '/page2' }: { back?: boolean; logoHref?: string }) {
  const user = await getCurrentUser()

  return (
    <header className="owner-header">
      <Link href={logoHref} className="owner-logo">
        Dream Realm<span>BIBLICAL DREAM INTERPRETATION</span>
      </Link>
      <nav>
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        {user ? (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/account">Account</Link>
          </>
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
