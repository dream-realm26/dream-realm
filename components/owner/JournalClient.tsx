'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { localToday } from '@/lib/dates'
import { formatDay } from '@/lib/format'
import { JOURNAL_BODY_MAX, JOURNAL_MOOD_MAX, JOURNAL_TITLE_MAX } from '@/lib/journal'
import { canUseFeature, featureUpsell } from '@/lib/features'
import { buildSymbolPatterns, normalizeSymbolName } from '@/lib/patterns'
import type { DreamRecord, JournalRecord } from '@/lib/types'
import { VoiceCaptureButton } from './VoiceCapture'

type Tab = 'dreams' | 'journal' | 'patterns'

export function JournalClient({
  plan,
  initialEntries,
  dreams: initialDreams,
  patterns,
}: {
  plan: 'seeker' | 'disciple'
  initialEntries: JournalRecord[]
  dreams: DreamRecord[]
  patterns: { name: string; detail: string }[]
}) {
  const today = localToday()
  const [tab, setTab] = useState<Tab>('dreams')
  const [entries, setEntries] = useState(initialEntries)
  const [dreams, setDreams] = useState(initialDreams)
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [title, setTitle] = useState('')
  const [mood, setMood] = useState('')
  const [entryDate, setEntryDate] = useState(today)
  const [draft, setDraft] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [symbolFilter, setSymbolFilter] = useState('')
  const [unfoldDrafts, setUnfoldDrafts] = useState<Record<string, string>>({})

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

  const filteredEntries = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase()
    const sorted = [...entries].sort((a, b) => {
      if (a.entryDate !== b.entryDate) return a.entryDate < b.entryDate ? 1 : -1
      return a.createdAt < b.createdAt ? 1 : -1
    })
    if (!q) return sorted
    return sorted.filter(
      (entry) =>
        entry.body.toLowerCase().includes(q) ||
        entry.title.toLowerCase().includes(q) ||
        entry.mood.toLowerCase().includes(q) ||
        entry.entryDate.includes(q),
    )
  }, [appliedQuery, entries])

  function resetComposer() {
    setTitle('')
    setMood('')
    setEntryDate(today)
    setDraft('')
    setEditingId(null)
  }

  async function save() {
    setError('')
    setBusy(true)
    try {
      const payload = { title, body: draft, mood, entryDate }
      const res = await fetch('/api/journal', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId ? { id: editingId, ...payload } : payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not save the entry.')
        return
      }
      setEntries((current) => {
        const next = editingId
          ? current.map((entry) => (entry.id === editingId ? data.entry : entry))
          : [data.entry, ...current]
        return next
      })
      resetComposer()
      setTab('journal')
    } catch {
      setError('Could not save the entry.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this journal entry?')) return
    setError('')
    const res = await fetch('/api/journal', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Could not delete the entry.')
      return
    }
    setEntries((current) => current.filter((entry) => entry.id !== id))
    if (editingId === id) resetComposer()
  }

  function startEdit(entry: JournalRecord) {
    setEditingId(entry.id)
    setTitle(entry.title)
    setMood(entry.mood)
    setEntryDate(entry.entryDate)
    setDraft(entry.body)
    setTab('journal')
    setOpenId(entry.id)
  }

  async function saveUnfold(id: string) {
    setError('')
    const dream = dreams.find((item) => item.id === id)
    const note = unfoldDrafts[id] ?? dream?.unfoldNote ?? ''
    const res = await fetch('/api/dreams', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, unfoldNote: note }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Could not save the follow-up note.')
      return
    }
    setDreams((current) => current.map((item) => (item.id === id ? { ...item, unfoldNote: data.dream.unfoldNote } : item)))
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

  const searching = Boolean(appliedQuery.trim())

  return (
    <>
      <h2 className="page-heading">
        Journal <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>({plan === 'disciple' ? 'Disciple' : 'Seeker'})</span>
      </h2>
      <p className="sub">Saved dream readings and a private journal of notes, prayers, and reflections.</p>

      <div className="search-box">
        <h3>Research Past Dreams</h3>
        <p>Search saved dreams and personal journal entries.</p>
        <form
          className="search-row"
          onSubmit={(event) => {
            event.preventDefault()
            setAppliedQuery(query)
          }}
        >
          <input
            type="search"
            placeholder="Search symbols, words, or themes (e.g. door, water, house)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search dreams and journal"
          />
          <button type="submit">Search</button>
        </form>
      </div>

      {plan === 'disciple' ? (
        <div className="connections">
          <h3>Recurring Patterns (auto-detected)</h3>
          <p style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '0.6rem' }}>
            The site reviews your saved dreams and journal for repeated symbols.
          </p>
          {patterns.length === 0 ? (
            <p>No recurring symbols yet. Save a few dreams and journal notes to see patterns here.</p>
          ) : (
            <ul>
              {patterns.map((pattern) => (
                <li key={pattern.name}>
                  <strong>{pattern.name}</strong> — {pattern.detail}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      <div className="journal-tabs" role="tablist" aria-label="Journal sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'dreams'}
          className={tab === 'dreams' ? 'active' : undefined}
          onClick={() => setTab('dreams')}
        >
          Saved Dreams ({dreams.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'journal'}
          className={tab === 'journal' ? 'active' : undefined}
          onClick={() => setTab('journal')}
        >
          My Journal ({entries.length})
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

      {(tab === 'dreams' || searching) && (
        <section className="journal-panel" aria-label="Saved Dreams">
          {searching ? <h3 className="journal-panel-title">Saved Dreams</h3> : null}
          {filteredDreams.length === 0 ? (
            <p className="sub">{searching ? 'No saved dreams match that search.' : 'No saved dreams yet.'}</p>
          ) : (
            filteredDreams.map((dream) => (
              <article className="entry" key={dream.id}>
                <div className="entry-date">Dreamed on {formatDay(dream.dreamDate)}</div>
                <div className="entry-title">{dream.title}</div>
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
                      max={today}
                      min="1900-01-01"
                      onChange={(e) => {
                        if (e.target.value) void saveDreamDate(dream.id, e.target.value)
                      }}
                    />
                  </label>
                </div>
                <label className="unfold-journal">
                  How did this unfold?
                  <textarea
                    className="unfold-textarea"
                    value={unfoldDrafts[dream.id] ?? dream.unfoldNote ?? ''}
                    maxLength={4000}
                    onChange={(e) => setUnfoldDrafts((current) => ({ ...current, [dream.id]: e.target.value }))}
                  />
                </label>
                <button
                  type="button"
                  className="outline-btn"
                  onClick={() => void saveUnfold(dream.id)}
                >
                  Save
                </button>
              </article>
            ))
          )}
        </section>
      )}

      {tab === 'patterns' && !searching ? (
        <section className="journal-panel" aria-label="Your Patterns">
          {!patternsAllowed ? (
            <p className="feature-upsell">{featureUpsell('patterns')}</p>
          ) : (
            <>
              <h3 className="journal-panel-title">Recurring symbols</h3>
              {symbolPatterns.length === 0 ? (
                <p className="sub">Save a few readings to see recurring symbols here.</p>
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
                          setTab('dreams')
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
      ) : null}

      {(tab === 'journal' || searching) && (
        <section className="journal-panel" aria-label="My Journal">
          {searching ? <h3 className="journal-panel-title">My Journal</h3> : null}
          <div className="new-entry">
            <h3>{editingId ? 'Edit Journal Entry' : 'New Journal Entry'}</h3>
            <label htmlFor="journal-title">Title (optional)</label>
            <input
              id="journal-title"
              className="journal-input"
              maxLength={JOURNAL_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <label htmlFor="journal-mood">Mood or tag (optional)</label>
            <input
              id="journal-mood"
              className="journal-input"
              maxLength={JOURNAL_MOOD_MAX}
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="e.g. peaceful, searching"
            />
            <label htmlFor="journal-date">Entry date</label>
            <input
              id="journal-date"
              className="date-input"
              type="date"
              value={entryDate}
              max={today}
              min="1900-01-01"
              onChange={(e) => setEntryDate(e.target.value || today)}
            />
            <div className="dream-form-label-row">
              <label htmlFor="journal-body">Entry</label>
              <VoiceCaptureButton
                disabled={busy}
                onInsert={(text) => setDraft((current) => (current.trim() ? `${current.trim()} ${text}` : text))}
              />
            </div>
            <textarea
              id="journal-body"
              placeholder="Write a reflection, prayer, or note..."
              maxLength={JOURNAL_BODY_MAX}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="entry-actions">
              <button type="button" onClick={() => void save()} disabled={busy}>
                {editingId ? 'Save Changes' : 'Save Entry'}
              </button>
              {editingId ? (
                <button type="button" className="outline-btn" onClick={resetComposer}>
                  Cancel
                </button>
              ) : null}
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <p className="sub">{searching ? 'No journal entries match that search.' : 'No journal entries yet.'}</p>
          ) : (
            filteredEntries.map((entry) => (
              <article className="entry" key={entry.id}>
                <div className="entry-date">{formatDay(entry.entryDate)}</div>
                <div className="entry-title">{entry.title}</div>
                {entry.mood ? <p className="entry-mood">{entry.mood}</p> : null}
                <p className="entry-preview">{openId === entry.id ? entry.body : entry.body.slice(0, 180)}</p>
                <div className="entry-actions">
                  <button
                    type="button"
                    className="entry-link"
                    style={{ background: 'none', border: 'none', padding: 0 }}
                    onClick={() => setOpenId(openId === entry.id ? null : entry.id)}
                  >
                    {openId === entry.id ? 'Hide full entry' : 'View full entry →'}
                  </button>
                  <button type="button" className="outline-btn" onClick={() => startEdit(entry)}>
                    Edit
                  </button>
                  <button type="button" className="outline-btn danger" onClick={() => void remove(entry.id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      )}
    </>
  )
}
