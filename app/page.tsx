import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const user = await getCurrentUser()

  return (
    <main className="home-shell relative flex min-h-screen flex-col items-center px-5 text-center sm:px-8">
      <nav className="home-auth" aria-label="Account">
        <Link href="/about">About</Link>
        {user ? (
          <Link href="/dashboard">Dashboard</Link>
        ) : (
          <>
            <Link href="/sign-in">Sign In</Link>
            <Link href="/sign-up">Sign Up</Link>
          </>
        )}
      </nav>

      <section className="home-hero">
        <h1 className="max-w-full font-serif text-[clamp(2.4rem,10vw,5.15rem)] font-normal leading-[1.05] tracking-[0.03em] text-foreground [text-shadow:var(--shadow-glow)]">
          Dream Realm
        </h1>

        <p className="mt-2 max-w-[22rem] font-serif text-[clamp(0.95rem,3.2vw,1.2rem)] italic leading-relaxed text-muted-foreground sm:mt-3 sm:max-w-xl">
          An AI-Powered Biblical Dream Mapping Platform.
        </p>

        <Link
          href="/page2"
          className="mt-7 inline-block max-w-full border border-gold px-5 py-2.5 font-serif text-[0.68rem] uppercase tracking-[0.16em] text-gold transition-colors duration-300 hover:bg-gold hover:text-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:mt-8 sm:px-7 sm:py-3 sm:text-[0.8rem] sm:tracking-[0.18em]"
        >
          Enter Your Dream Realm
        </Link>
      </section>

      <section className="why-home" aria-labelledby="why-dream-realm">
        <h2 id="why-dream-realm">Why Dream Realm</h2>
        <div className="why-grid">
          <article>
            <h3>Rooted in Scripture</h3>
            <p>Explore your dreams in the light of the Bible, not secular dream dictionaries.</p>
          </article>
          <article>
            <h3>Hebrew &amp; Greek insights</h3>
            <p>See the original-language words, Strong&apos;s numbers and related verses behind your dream&apos;s symbols.</p>
          </article>
          <article>
            <h3>See the patterns</h3>
            <p>Track recurring symbols across your dreams over time.</p>
          </article>
          <article>
            <h3>Humble by design</h3>
            <p>Every mapping is offered as a possibility, pointing you back to prayer and biblical counsel.</p>
          </article>
        </div>
        <Link href="/about" className="why-story">Read our story →</Link>
      </section>

      <footer className="home-footer">
        <Link href="/about">About</Link>
        {' · '}
        <Link href="/shared-dreams">Shared Dreams</Link>
        {' · '}
        <Link href="/help">Help</Link>
        {' · '}
        <Link href="/about#faq">FAQ</Link>
        {' · '}
        <Link href="/privacy">Privacy Policy</Link>
        {' · '}
        <Link href="/terms">Terms of Service</Link>
        <p>© {new Date().getFullYear()} Dream Realm. All rights reserved.</p>
      </footer>
    </main>
  )
}
