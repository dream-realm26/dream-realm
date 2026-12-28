'use client'

import { useCompletion } from '@ai-sdk/react'
import { useEffect, useRef } from 'react'
import { InterpretationView } from './interpretation-view'

const MAX_LENGTH = 4000

const FRIENDLY_ERROR =
  'The interpretation could not be completed just now. Please try again in a moment.'

export function DreamInterpreter({ initialDream = '' }: { initialDream?: string }) {
  const { completion, complete, input, handleInputChange, isLoading, error, stop } =
    useCompletion({ api: '/api/interpret', initialInput: initialDream })

  const canSubmit = input.trim().length > 0 && !isLoading

  // If a dream arrives in the query string, start interpreting after mount.
  // Deferring to a timer (cleared on unmount) lets React's development
  // mount/unmount/remount cycle settle, so exactly one request streams into the mounted hook.
  const autoStarted = useRef(false)
  useEffect(() => {
    if (!initialDream || autoStarted.current) return
    const timer = setTimeout(() => {
      autoStarted.current = true
      complete(initialDream)
    }, 0)
    return () => clearTimeout(timer)
  }, [initialDream, complete])

  return (
    <div className="flex flex-col gap-10">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (canSubmit) complete(input)
        }}
        className="flex flex-col gap-4"
      >
        <label htmlFor="dream" className="sr-only">
          Describe your dream
        </label>
        <textarea
          id="dream"
          name="prompt"
          value={input}
          onChange={handleInputChange}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || !(e.metaKey || e.ctrlKey)) return
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            e.preventDefault()
            if (canSubmit) e.currentTarget.form?.requestSubmit()
          }}
          maxLength={MAX_LENGTH}
          rows={7}
          required
          placeholder="I was standing by a river at dusk when a white dove landed on my shoulder..."
          className="w-full resize-y border border-gold/50 bg-surface p-4 font-serif text-lg leading-relaxed text-foreground placeholder:text-subtle focus:border-gold focus:outline-none sm:p-5"
        />
        <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-center font-serif text-sm tracking-wide text-muted-foreground sm:text-left" aria-live="polite">
            {input.length} / {MAX_LENGTH}
          </span>
          {isLoading ? (
            <button
              type="button"
              onClick={stop}
              className="border border-gold/60 px-6 py-3 font-serif text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-gold hover:text-gold sm:text-sm"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSubmit}
              className="border border-gold px-6 py-3 font-serif text-[0.7rem] uppercase tracking-[0.16em] text-gold transition-colors duration-300 hover:bg-gold hover:text-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gold sm:px-8 sm:text-sm sm:tracking-[0.18em]"
            >
              Interpret
            </button>
          )}
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="border border-gold/35 bg-surface px-4 py-4 text-center font-serif text-base leading-relaxed text-muted-foreground"
        >
          {FRIENDLY_ERROR}
        </p>
      )}

      {(completion || isLoading) && (
        <InterpretationView text={completion} isStreaming={isLoading} />
      )}
    </div>
  )
}
