import type { Metadata } from 'next'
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
    <main className="flex flex-col items-center px-6 pt-8 pb-16 md:pt-12">
      <div className="flex w-full max-w-2xl flex-col gap-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-4xl font-medium tracking-wide text-gold text-balance md:text-5xl">
            Enter Your Dream
          </h1>
          <p className="max-w-md text-lg italic leading-relaxed text-muted-foreground text-pretty">
            Describe what you saw, felt, and heard. The more detail you share, the richer the reading.
          </p>
        </header>

        <DreamInterpreter initialDream={initialDream} />
      </div>
    </main>
  )
}
