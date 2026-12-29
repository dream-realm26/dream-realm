import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const user = await getCurrentUser()

  return (
    <main className="home-shell relative flex min-h-screen flex-col items-center justify-center px-5 py-16 text-center sm:px-8">
      <nav className="home-auth" aria-label="Account">
        {user ? (
          <Link href="/dashboard">Dashboard</Link>
        ) : (
          <>
            <Link href="/sign-in">Sign In</Link>
            <Link href="/sign-up">Sign Up</Link>
          </>
        )}
      </nav>

      <h1 className="max-w-full font-serif text-[clamp(2.4rem,10vw,5.15rem)] font-normal leading-[1.05] tracking-[0.03em] text-foreground [text-shadow:var(--shadow-glow)]">
        Dream Realm
      </h1>

      <p className="mt-2 max-w-[22rem] font-serif text-[clamp(0.95rem,3.2vw,1.2rem)] italic leading-relaxed text-muted-foreground sm:mt-3 sm:max-w-xl">
        An AI-Powered Biblical Dream Interpretation Platform.
      </p>

      <Link
        href="/page2"
        className="mt-7 inline-block max-w-full border border-gold px-5 py-2.5 font-serif text-[0.68rem] uppercase tracking-[0.16em] text-gold transition-colors duration-300 hover:bg-gold hover:text-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:mt-8 sm:px-7 sm:py-3 sm:text-[0.8rem] sm:tracking-[0.18em]"
      >
        Enter Your Dream Realm
      </Link>
      <footer className="home-footer">
        <Link href="/privacy">Privacy Policy</Link>
        {' · '}
        <Link href="/terms">Terms of Service</Link>
      </footer>
    </main>
  )
}
