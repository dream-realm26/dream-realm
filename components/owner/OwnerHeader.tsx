import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'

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
