import type { Metadata } from 'next'
import Link from 'next/link'
import { DreamInterpreter } from '@/components/dream-interpreter'

export const metadata: Metadata = {
  title: 'Interpret Your Dream — Dream Realm',
  description:
    'Describe your dream and receive a biblical reading of its symbols, related scripture, and a short reflection.',
}

export default function InterpretPage() {
  return (
    <main className="flex min-h-screen flex-col items-center px-6 py-12 md:py-20">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-gold"
          >
            Dream Realm
          </Link>
          <h1 className="font-serif text-4xl font-normal tracking-wide text-balance [text-shadow:var(--shadow-glow)] md:text-5xl">
            Enter Your Dream
          </h1>
          <p className="max-w-md font-serif text-lg italic leading-relaxed text-muted-foreground text-pretty">
            Describe what you saw, felt, and heard. The more detail you share, the richer the reading.
          </p>
        </header>

        <DreamInterpreter />
      </div>
    </main>
  )
}
