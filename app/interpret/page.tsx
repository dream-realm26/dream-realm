import type { Metadata } from 'next'
import Link from 'next/link'
import { DreamInterpreter } from '@/components/dream-interpreter'

export const metadata: Metadata = {
  title: 'Interpret Your Dream — Dream Realm',
  description:
    'Describe your dream and receive a biblical reading of its symbols, related scripture, and a short reflection.',
}

export default function InterpretPage({
  searchParams,
}: {
  searchParams: { dream?: string | string[] }
}) {
  const raw = Array.isArray(searchParams.dream) ? searchParams.dream[0] : searchParams.dream
  const initialDream = raw?.trim().slice(0, 4000) ?? ''

  return (
    <main className="flex min-h-screen flex-col items-center px-5 py-12 sm:px-6 md:py-20">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <Link
            href="/"
            className="font-serif text-[0.7rem] uppercase tracking-[0.22em] text-gold transition-colors hover:text-foreground"
          >
            Dream Realm
          </Link>
          <h1 className="max-w-full font-serif text-[clamp(2rem,8vw,3.25rem)] font-normal leading-tight tracking-[0.04em] text-foreground [text-shadow:var(--shadow-glow)]">
            Enter Your Dream
          </h1>
          <p className="max-w-md font-serif text-lg italic leading-relaxed text-muted-foreground text-pretty">
            Describe what you saw, felt, and heard. The more detail you share, the richer the reading.
          </p>
        </header>

        <DreamInterpreter initialDream={initialDream} />
      </div>
    </main>
  )
}
