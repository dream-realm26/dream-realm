'use client'

import { useCompletion } from '@ai-sdk/react'
import { InterpretationView } from './interpretation-view'

const MAX_LENGTH = 4000

export function DreamInterpreter() {
  const { completion, complete, input, handleInputChange, isLoading, error, stop } =
    useCompletion({ api: '/api/interpret' })

  const canSubmit = input.trim().length > 0 && !isLoading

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
          className="w-full resize-y border border-border bg-surface p-5 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-gold focus:outline-none"
        />
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {input.length} / {MAX_LENGTH}
          </span>
          {isLoading ? (
            <button
              type="button"
              onClick={stop}
              className="border border-border px-8 py-3 text-sm uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:border-gold hover:text-gold"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSubmit}
              className="border border-gold px-8 py-3 text-sm uppercase tracking-[0.15em] text-gold transition-colors duration-300 hover:bg-gold hover:text-gold-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gold"
            >
              Interpret
            </button>
          )}
        </div>
      </form>

      {error && (
        <p role="alert" className="border border-destructive/40 p-4 text-sm leading-relaxed text-destructive">
          The interpretation could not be completed. Please try again in a moment.
        </p>
      )}

      {(completion || isLoading) && (
        <InterpretationView text={completion} isStreaming={isLoading} />
      )}
    </div>
  )
}
