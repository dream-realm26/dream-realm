'use client'

import { useEffect, useId, useRef, useState } from 'react'
import './pattern-verses.css'

type VerseMatch = {
  start: number
  end: number
}

type VerseHit = {
  reference: string
  text: string
  matches: VerseMatch[]
}

type VersePage = {
  symbol: string
  total: number
  offset: number
  verses: VerseHit[]
}

function highlightVerse(text: string, matches: VerseMatch[]) {
  if (!matches.length) return text
  const parts: Array<string | { text: string }> = []
  let cursor = 0
  for (const match of matches) {
    if (match.start > cursor) parts.push(text.slice(cursor, match.start))
    parts.push({ text: text.slice(match.start, match.end) })
    cursor = match.end
  }
  if (cursor < text.length) parts.push(text.slice(cursor))
  return parts.map((part, index) =>
    typeof part === 'string' ? (
      <span key={`t-${index}`}>{part}</span>
    ) : (
      <mark key={`m-${index}`} className="pattern-verse-hit">
        {part.text}
      </mark>
    ),
  )
}

export function PatternVersesPanel({
  symbol,
  onClose,
}: {
  symbol: string
  onClose: () => void
}) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  const [page, setPage] = useState<VersePage | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  onCloseRef.current = onClose

  useEffect(() => {
    closeRef.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    setPage(null)
    void fetch(`/api/pattern-verses?symbol=${encodeURIComponent(symbol)}&offset=0`)
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'The verses could not be loaded.')
        if (!cancelled) setPage(data as VersePage)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'The verses could not be loaded.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [symbol])

  async function showMore() {
    if (!page || loadingMore) return
    setLoadingMore(true)
    setError('')
    try {
      const res = await fetch(
        `/api/pattern-verses?symbol=${encodeURIComponent(symbol)}&offset=${page.verses.length}`,
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'More verses could not be loaded.')
      const next = data as VersePage
      setPage({
        ...next,
        verses: [...page.verses, ...next.verses],
      })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'More verses could not be loaded.')
    } finally {
      setLoadingMore(false)
    }
  }

  const shown = page?.verses.length ?? 0
  const total = page?.total ?? 0

  return (
    <div className="pattern-verses-backdrop" onClick={onClose}>
      <div
        className="pattern-verses-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pattern-verses-head">
          <h2 id={titleId}>
            {page ? `${page.symbol} — ${page.total} ${page.total === 1 ? 'verse' : 'verses'} in the KJV` : symbol}
          </h2>
          <button ref={closeRef} type="button" className="pattern-verses-close" onClick={onClose}>
            Close
          </button>
        </div>
        {loading ? <p className="pattern-verses-status">Loading verses…</p> : null}
        {error ? <p className="pattern-verses-status">{error}</p> : null}
        {page ? (
          <>
            <ol className="pattern-verses-list">
              {page.verses.map((verse) => (
                <li key={verse.reference}>
                  <p className="pattern-verses-ref">{verse.reference}</p>
                  <p className="pattern-verses-text">{highlightVerse(verse.text, verse.matches)}</p>
                </li>
              ))}
            </ol>
            {shown < total ? (
              <button type="button" className="pattern-verses-more" onClick={() => void showMore()} disabled={loadingMore}>
                {loadingMore ? 'Loading…' : 'Show more'}
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  )
}
