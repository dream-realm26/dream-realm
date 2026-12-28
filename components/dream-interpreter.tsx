'use client'

import { useCompletion } from '@ai-sdk/react'
import { useEffect, useRef } from 'react'
import { InterpretationView } from './interpretation-view'

const MAX_LENGTH = 4000

export function DreamInterpreter({ initialDream = '' }: { initialDream?: string }) {
  const { completion, complete, input, handleInputChange, isLoading, error, stop } =
    useCompletion({ api: '/api/interpret', initialInput: initialDream })

  const canSubmit = input.trim().length > 0 && !isLoading

  // Dreams submitted from the homepage search bar start interpreting right away.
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
          className="w-full resize-y rounded-xl border border-gold/40 bg-surface p-5 text-base leading-relaxed text-foreground shadow-[var(--shadow-panel)] placeholder:text-subtle focus:border-gold focus:outline-none"
        />
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {input.length} / {MAX_LENGTH}
          </span>
          {isLoading ? (
            <button
              type="button"
              onClick={stop}
              className="rounded-md border border-border px-7 py-3 text-[0.95rem] text-muted-foreground transition-colors hover:border-gold hover:text-gold"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-md bg-gold px-7 py-3 text-[0.95rem] font-semibold text-gold-foreground transition-colors hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-gold"
            >
              Interpret My Dream <span aria-hidden="true">&rsaquo;</span>
            </button>
          )}
        </div>
      </form>

      {error && (
        <p role="alert" className="rounded-md border border-destructive/40 p-4 text-sm leading-relaxed text-destructive">
          The interpretation could not be completed. Please try again in a moment.
        </p>
      )}

      {(completion || isLoading) && (
        <InterpretationView text={completion} isStreaming={isLoading} />
      )}
    </div>
  )
}
