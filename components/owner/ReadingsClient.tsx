'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { formatDay } from '@/lib/format'
import { useLocalToday } from '@/lib/use-local-today'
import { canUseFeature, featureUpsell } from '@/lib/features'
import { buildSymbolPatterns, normalizeSymbolName } from '@/lib/patterns'
import { interpretationPath } from '@/lib/tester'
import type { DreamRecord } from '@/lib/types'

type Tab = 'readings' | 'patterns'

export function ReadingsClient({
  plan,
  dreams: initialDreams,
}: {
  plan: 'seeker' | 'disciple'
  dreams: DreamRecord[]
}) {
  const today = useLocalToday()
  const [tab, setTab] = useState<Tab>('readings')
  const [dreams, setDreams] = useState(initialDreams)
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [symbolFilter, setSymbolFilter] = useState('')
  const [error, setError] = useState('')

  const filteredDreams = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase()
    const sorted = [...dreams].sort((a, b) => {
      if (a.dreamDate !== b.dreamDate) return a.dreamDate < b.dreamDate ? 1 : -1
      return a.createdAt < b.createdAt ? 1 : -1
    })
    const searched = !q
      ? sorted
      : sorted.filter(
          (dream) =>
            dream.dreamText.toLowerCase().includes(q) ||
            dream.title.toLowerCase().includes(q) ||
            dream.dreamDate.includes(q) ||
            JSON.stringify(dream.result).toLowerCase().includes(q),
        )
    if (!symbolFilter) return searched
    return searched.filter((dream) =>
      (dream.result.symbols ?? []).some((symbol) => normalizeSymbolName(symbol.name) === symbolFilter),
    )
  }, [appliedQuery, dreams, symbolFilter])

  const symbolPatterns = useMemo(() => buildSymbolPatterns(dreams), [dreams])
  const patternsAllowed = canUseFeature(plan, 'patterns')

  async function saveDreamDate(id: string, dreamDate: string) {
    setError('')
    const res = await fetch('/api/dreams', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, dreamDate }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Could not update the dream date.')
      return
    }
    setDreams((current) => current.map((dream) => (dream.id === id ? { ...dream, dreamDate: data.dream.dreamDate } : dream)))
  }

  return (
    <>
      <h2 className="page-heading">Dream Interpretations</h2>
      <p className="sub">Saved interpretations for your dreams, with dates, search, and patterns.</p>
      {interpretationPath(plan) ? (
        <p className="new-reading-wrap">
          <Link href={interpretationPath(plan)!} className="gold-btn new-reading-btn">New Dream Interpretation</Link>
        </p>
      ) : null}

      <div className="search-box">
        <h3>Search Dream Interpretations</h3>
        <p>Search titles, dream text, dates, or symbols.</p>
        <form
          className="search-row"
          onSubmit={(event) => {
            event.preventDefault()
            setAppliedQuery(query)
            setTab('readings')
          }}
        >
          <input
            type="search"
            placeholder="Search symbols, words, or themes (e.g. door, water, house)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search dream interpretations"
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="journal-tabs" role="tablist" aria-label="Dream Interpretations sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'readings'}
          className={tab === 'readings' ? 'active' : undefined}
          onClick={() => setTab('readings')}
        >
          All Interpretations ({dreams.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'patterns'}
          className={tab === 'patterns' ? 'active' : undefined}
          onClick={() => setTab('patterns')}
        >
          Your Patterns
        </button>
      </div>

      {error ? <p className="form-error">{error}</p> : null}
      {symbolFilter ? (
        <p className="sub">
          Showing interpretations with this symbol.{' '}
          <button type="button" className="entry-link" style={{ background: 'none', border: 'none', padding: 0 }} onClick={() => setSymbolFilter('')}>
            Clear filter
          </button>
        </p>
      ) : null}

      {tab === 'readings' ? (
        <section className="journal-panel" aria-label="All Interpretations">
          {filteredDreams.length === 0 ? (
            <p className="sub">{appliedQuery.trim() || symbolFilter ? 'No dream interpretations match that search.' : 'No saved dream interpretations yet.'}</p>
          ) : (
            filteredDreams.map((dream) => (
              <article className="entry" key={dream.id}>
                <div className="entry-date">{formatDay(dream.dreamDate)}</div>
                <div className="entry-title">{dream.title}</div>
                <div className="plan-badge">{dream.tier === 'disciple' ? 'Disciple' : 'Seeker'}</div>
                <p className="entry-preview">{dream.dreamText.slice(0, 180)}</p>
                <div className="entry-actions">
                  <Link href={`/interpretations/${dream.id}`} className="entry-link">
                    View interpretation →
                  </Link>
                  <label className="inline-date">
                    Dream date
                    <input
                      className="date-input"
                      type="date"
                      value={dream.dreamDate}
                      max={today || undefined}
                      min="1900-01-01"
                      onChange={(e) => {
                        if (e.target.value) void saveDreamDate(dream.id, e.target.value)
                      }}
                    />
                  </label>
                </div>
              </article>
            ))
          )}
        </section>
      ) : (
        <section className="journal-panel" aria-label="Your Patterns">
          {!patternsAllowed ? (
            <p className="feature-upsell">{featureUpsell('patterns')}</p>
          ) : (
            <>
              <h3 className="journal-panel-title">Recurring symbols</h3>
              {symbolPatterns.length === 0 ? (
                <p className="sub">Save a few interpretations to see recurring symbols here.</p>
              ) : (
                <div className="pattern-bars">
                  {symbolPatterns.map((pattern) => (
                    <div className="pattern-row" key={pattern.key}>
                      <div className="pattern-label">
                        <strong>{pattern.name}</strong>
                        <span>{pattern.count}</span>
                      </div>
                      <div className="pattern-bar" aria-hidden="true">
                        <span style={{ width: `${Math.max(12, (pattern.count / symbolPatterns[0].count) * 100)}%` }} />
                      </div>
                      <button
                        type="button"
                        className="entry-link"
                        onClick={() => {
                          setSymbolFilter(pattern.key)
                          setTab('readings')
                        }}
                      >
                        View dreams
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <h3 className="journal-panel-title">Your Symbol Dictionary</h3>
              <div className="notes-grid">
                {symbolPatterns.filter((pattern) => pattern.count >= 2).map((pattern) => (
                  <article className="note-card" key={`dict-${pattern.key}`}>
                    <h4>{pattern.name.toUpperCase()}</h4>
                    <p className="meaning">
                      {pattern.meanings[0]
                        ? `Some may see this as possibly connected with this stored meaning: ${pattern.meanings[0]}`
                        : 'Some may see this as possibly carrying more than one biblical meaning.'}
                    </p>
                    <p className="possibilities">Appeared in {pattern.count} dreams</p>
                    <div className="verse-chips">
                      {pattern.verses.slice(0, 4).map((verse) => (
                        <span className="verse-chip" key={verse.reference}>{verse.reference}</span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </>
  )
}
