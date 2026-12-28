import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 p-8 text-center">
      <div className="flex flex-col items-center gap-4">
        <h1 className="font-serif text-6xl font-normal tracking-wide text-balance [text-shadow:var(--shadow-glow)] md:text-7xl">
          Dream Realm
        </h1>
        <p className="max-w-md font-serif text-xl italic leading-relaxed text-muted-foreground text-pretty md:text-2xl">
          An AI-Powered Biblical Dream Interpretation Platform.
        </p>
      </div>

      <Link
        href="/interpret"
        className="inline-block border border-gold px-8 py-3.5 text-sm uppercase tracking-[0.15em] text-gold transition-colors duration-300 hover:bg-gold hover:text-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      >
        Enter Your Dream Realm
      </Link>
    </main>
  )
}
