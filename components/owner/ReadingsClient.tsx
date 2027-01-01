'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { DeleteMappingButton } from './DeleteMappingButton'
import { formatDay } from '@/lib/format'
import { useLocalToday } from '@/lib/use-local-today'
import { canUseFeature, featureUpsell } from '@/lib/features'
import { mappingSearchEmptyMessage, searchDreamMappings } from '@/lib/mapping-search'
import { buildPatternInsights, dreamHasSymbol, trendLabel, type SymbolPattern } from '@/lib/patterns'
import { interpretationPath } from '@/lib/tester'
import type { DreamRecord } from '@/lib/types'

type Tab = 'readings' | 'patterns'

type BiblicalLink = {
  reference: string
  quote: string
}

function monthLabel(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  if (!match) return month
  const parsed = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
  return parsed.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function PatternVerse({
  link,
  open,
  onToggle,
}: {
  link: BiblicalLink
  open: boolean
  onToggle: () => void
}) {
  return (
    <span className="pattern-verse-wrap">
      <button
        type="button"
        className="pattern-verse"
        title={link.quote}
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation()
          onToggle()
        }}
      >
        {link.reference}
      </button>
      {open ? <span className="pattern-verse-quote">{link.quote}</span> : null}
    </span>
  )
}

export function ReadingsClient({
  plan,
  dreams: initialDreams,
  biblicalLinks,
  initialTab = 'readings',
}: {
  plan: 'seeker' | 'disciple'
  dreams: DreamRecord[]
  biblicalLinks: Record<string, BiblicalLink>
  initialTab?: Tab
}) {
  const today = useLocalToday()
  const [tab, setTab] = useState<Tab>(initialTab)
  const [dreams, setDreams] = useState(initialDreams)
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [symbolFilter, setSymbolFilter] = useState('')
  const [error, setError] = useState('')
  const [openVerseKey, setOpenVerseKey] = useState('')

  const searchMatches = useMemo(() => {
    const sorted = [...dreams].sort((a, b) => {
      if (a.dreamDate !== b.dreamDate) return a.dreamDate < b.dreamDate ? 1 : -1
      return a.createdAt < b.createdAt ? 1 : -1
    })
    const searched = searchDreamMappings(sorted, appliedQuery)
    if (!symbolFilter) return searched
    return searched.filter((match) => dreamHasSymbol(match.dream, symbolFilter, dreams))
  }, [appliedQuery, dreams, symbolFilter])

  const insights = useMemo(() => buildPatternInsights(dreams), [dreams])
  const patternsAllowed = canUseFeature(plan, 'patterns')
  const linkedSymbols = insights.symbols.filter((pattern) => biblicalLinks[pattern.key])
  const unlinkedSymbols = insights.symbols.filter((pattern) => !biblicalLinks[pattern.key])
  const recurringLinked = linkedSymbols.filter((pattern) => pattern.count >= 2)
  const onceLinked = linkedSymbols.filter((pattern) => pattern.count < 2)

  function viewSymbolDreams(key: string) {
    setSymbolFilter(key)
    setTab('readings')
  }

  function toggleVerse(key: string) {
    setOpenVerseKey((current) => (current === key ? '' : key))
  }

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

  function renderLinkedHighlight(pattern: SymbolPattern) {
    const link = biblicalLinks[pattern.key]
    if (!link) return null
    return (
      <article className="pattern-highlight" key={pattern.key}>
        <button type="button" className="pattern-highlight-main" onClick={() => viewSymbolDreams(pattern.key)}>
          <span className="pattern-highlight-top">
            <strong>{pattern.name}</strong>
            <span className="pattern-count">{pattern.count}</span>
          </span>
          <span className="pattern-meta">First seen {formatDay(pattern.firstSeen)} · Last seen {formatDay(pattern.lastSeen)}</span>
          <span className="pattern-meta">{trendLabel(pattern.trend)}</span>
        </button>
        <PatternVerse link={link} open={openVerseKey === pattern.key} onToggle={() => toggleVerse(pattern.key)} />
      </article>
    )
  }

  function renderLinkedChip(pattern: SymbolPattern) {
    const link = biblicalLinks[pattern.key]
    if (!link) return null
    return (
      <span className="pattern-chip-wrap" key={pattern.key}>
        <button type="button" className="pattern-chip" onClick={() => viewSymbolDreams(pattern.key)}>
          {pattern.name}
          <span className="pattern-count">{pattern.count}</span>
        </button>
        <button
          type="button"
          className="pattern-verse"
          title={link.quote}
          aria-expanded={openVerseKey === pattern.key}
          onClick={() => toggleVerse(pattern.key)}
        >
          {link.reference}
        </button>
      </span>
    )
  }

  function renderUnlinkedChip(pattern: SymbolPattern) {
    return (
      <button
        type="button"
        className="pattern-chip pattern-chip-unlinked"
        key={pattern.key}
        onClick={() => viewSymbolDreams(pattern.key)}
      >
        {pattern.name}
        <span className="pattern-count">{pattern.count}</span>
      </button>
    )
  }

  return (
    <>
      <h1 className="page-heading">Dream Mapping</h1>
      <p className="sub">Saved mappings for your dreams, with dates, search, and patterns.</p>
      {interpretationPath(plan) ? (
        <p className="new-reading-wrap">
          <Link href={interpretationPath(plan)!} className="gold-btn new-reading-btn">New Dream Mapping</Link>
        </p>
      ) : null}

      <div className="search-box">
        <h3>Search Dream Mapping</h3>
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
            placeholder="Search symbols, words, dates, or themes (e.g. door, January 15, water)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setAppliedQuery(e.target.value)
              setTab('readings')
            }}
            aria-label="Search dream mappings"
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="journal-tabs" role="tablist" aria-label="Dream Mapping sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'readings'}
          className={tab === 'readings' ? 'active' : undefined}
          onClick={() => setTab('readings')}
        >
          All Mappings ({dreams.length})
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
          Showing mappings with this symbol.{' '}
          <button type="button" className="entry-link" style={{ background: 'none', border: 'none', padding: 0 }} onClick={() => setSymbolFilter('')}>
            Clear filter
          </button>
        </p>
      ) : null}

      {tab === 'readings' ? (
        <section className="journal-panel" aria-label="All Mappings">
          {searchMatches.length === 0 ? (
            <p className="sub">
              {appliedQuery.trim() || symbolFilter
                ? mappingSearchEmptyMessage(appliedQuery || 'this symbol')
                : 'No saved dream mappings yet.'}
            </p>
          ) : (
            searchMatches.map(({ dream, reasons }) => (
              <article className="entry" key={dream.id}>
                <div className="entry-date">{formatDay(dream.dreamDate)}</div>
                <div className="entry-title">{dream.title}</div>
                <div className="plan-badge">{dream.tier === 'disciple' ? 'Disciple' : 'Seeker'}</div>
                <p className="entry-preview">{dream.dreamText.slice(0, 180)}</p>
                {appliedQuery.trim() && reasons.length ? (
                  <p className="search-match-note">Matched {reasons.join(', ')}</p>
                ) : null}
                <div className="entry-actions">
                  <Link href={`/dream-mapping/${dream.id}`} className="entry-link">
                    View mapping →
                  </Link>
                  <DeleteMappingButton dreamId={dream.id} />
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
          ) : insights.mappingCount === 0 ? (
            <p className="sub">Save a few mappings to see recurring symbols here.</p>
          ) : (
            <>
              <div className="pattern-summary">
                <article>
                  <strong>{insights.mappingCount}</strong>
                  <span>Saved mappings</span>
                </article>
                <article>
                  <strong>{insights.recurringSymbolCount}</strong>
                  <span>Symbols seen more than once</span>
                </article>
                <article>
                  <strong>{insights.uniqueSymbolCount}</strong>
                  <span>Distinct symbols after grouping</span>
                </article>
                <article>
                  <strong>{insights.firstDate && insights.lastDate ? `${formatDay(insights.firstDate)} – ${formatDay(insights.lastDate)}` : '—'}</strong>
                  <span>Dream dates covered</span>
                </article>
              </div>

              <h3 className="journal-panel-title">Scripture-linked symbols</h3>
              <p className="sub">Each symbol with the same meaning appears once. A King James verse is shown where that word or image appears. Choose a symbol to open those dreams. Choose the verse to read the text.</p>
              {linkedSymbols.length === 0 ? (
                <p className="sub">No saved symbol has a verified King James match yet.</p>
              ) : (
                <>
                  {recurringLinked.length ? (
                    <div className="pattern-highlights">
                      {recurringLinked.map((pattern) => renderLinkedHighlight(pattern))}
                    </div>
                  ) : (
                    <p className="sub">No Scripture-linked symbol has appeared more than once yet.</p>
                  )}

                  {onceLinked.length ? (
                    <>
                      <div className="pattern-chips pattern-chips-linked">
                        {onceLinked.map((pattern) => renderLinkedChip(pattern))}
                      </div>
                      {onceLinked.some((pattern) => pattern.key === openVerseKey) && biblicalLinks[openVerseKey] ? (
                        <p className="pattern-verse-quote pattern-verse-quote-panel">{biblicalLinks[openVerseKey]?.quote}</p>
                      ) : null}
                    </>
                  ) : null}
                </>
              )}

              {unlinkedSymbols.length ? (
                <section className="no-biblical-link" aria-label="No biblical link">
                  <h3 className="journal-panel-title">No biblical link</h3>
                  <p className="sub">These symbols have no verified King James match. They still keep their counts and open the dreams where they appear.</p>
                  <div className="pattern-chips">
                    {unlinkedSymbols.map((pattern) => renderUnlinkedChip(pattern))}
                  </div>
                </section>
              ) : null}

              <h3 className="journal-panel-title">Verses across mappings</h3>
              {insights.verses.length === 0 ? (
                <p className="sub">Scripture references will appear here as mappings are saved.</p>
              ) : (
                <div className="pattern-cards">
                  {insights.verses.slice(0, 8).map((verse) => (
                    <article className="pattern-card" key={verse.reference}>
                      <div className="pattern-card-head">
                        <h4>{verse.reference}</h4>
                        <span>{verse.count}</span>
                      </div>
                      {verse.quote ? <p className="entry-preview">{verse.quote}</p> : null}
                      <p className="pattern-meta">First seen {formatDay(verse.firstSeen)} · Last seen {formatDay(verse.lastSeen)}</p>
                    </article>
                  ))}
                </div>
              )}

              <h3 className="journal-panel-title">Over time</h3>
              {insights.months.length === 0 ? (
                <p className="sub">Monthly notes will appear after mappings are saved.</p>
              ) : (
                <div className="pattern-months">
                  {insights.months.map((bucket) => (
                    <article className="pattern-card" key={bucket.month}>
                      <div className="pattern-card-head">
                        <h4>{monthLabel(bucket.month)}</h4>
                        <span>{bucket.mappingCount} {bucket.mappingCount === 1 ? 'mapping' : 'mappings'}</span>
                      </div>
                      <p className="pattern-meta">
                        {bucket.topSymbols.length
                          ? bucket.topSymbols.map((item) => `${item.name} (${item.count})`).join(' · ')
                          : 'No symbols recorded'}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </>
  )
}
