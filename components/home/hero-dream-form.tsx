'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function HeroDreamForm() {
  const router = useRouter()
  const [dream, setDream] = useState('')

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        const text = dream.trim()
        router.push(text ? `/interpret?dream=${encodeURIComponent(text)}` : '/interpret')
      }}
      className="mx-auto flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-gold/40 bg-surface shadow-[var(--shadow-panel)] sm:flex-row"
    >
      <div className="relative flex-1">
        <svg
          className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gold"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <label htmlFor="hero-dream" className="sr-only">
          Enter your dream
        </label>
        <input
          id="hero-dream"
          type="text"
          value={dream}
          onChange={(e) => setDream(e.target.value)}
          maxLength={4000}
          placeholder="Enter your dream"
          className="w-full bg-transparent py-4 pr-5 pl-12 text-base text-foreground placeholder:text-subtle focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="bg-gold px-6 py-3.5 text-[0.95rem] font-semibold text-gold-foreground transition-colors hover:bg-gold-light focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold-foreground"
      >
        Interpret My Dream <span aria-hidden="true">&rsaquo;</span>
      </button>
    </form>
  )
}
