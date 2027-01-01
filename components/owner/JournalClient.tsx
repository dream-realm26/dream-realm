'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { localToday } from '@/lib/dates'
import { formatDay } from '@/lib/format'
import { useLocalToday } from '@/lib/use-local-today'
import { JOURNAL_BODY_MAX, JOURNAL_MOOD_MAX, JOURNAL_TITLE_MAX } from '@/lib/journal'
import type { JournalRecord } from '@/lib/types'
import { VoiceCaptureButton } from './VoiceCapture'

export function JournalClient({
  plan,
  initialEntries,
  initialOpenId = '',
}: {
  plan: 'seeker' | 'disciple'
  initialEntries: JournalRecord[]
  initialOpenId?: string
}) {
  const today = useLocalToday()
  const [entries, setEntries] = useState(initialEntries)
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [title, setTitle] = useState('')
  const [mood, setMood] = useState('')
  const [entryDate, setEntryDate] = useState('')
  const [dateTouched, setDateTouched] = useState(false)
  const [draft, setDraft] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    if (today && !dateTouched && !editingId) setEntryDate(today)
  }, [today, dateTouched, editingId])
  const [openId, setOpenId] = useState<string | null>(initialOpenId || null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
    setEntryDate(today || localToday())
    setDateTouched(false)
    setDraft('')
    setEditingId(null)
  }

  async function save() {
    setError('')
    setBusy(true)
    try {
      const payload = { title, body: draft, mood, entryDate: entryDate || localToday() }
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
    setDateTouched(true)
    setEntryDate(entry.entryDate)
    setDraft(entry.body)
    setOpenId(entry.id)
  }

  const searching = Boolean(appliedQuery.trim())

  return (
    <>
      <h2 className="page-heading">
        Journal <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>({plan === 'disciple' ? 'Disciple' : 'Seeker'})</span>
      </h2>
      <p className="sub">A private place for personal reflections and feelings about your dreams.</p>

      <div className="search-box">
        <h3>Search Journal</h3>
        <p>Search your personal reflections.</p>
        <form
          className="search-row"
          onSubmit={(event) => {
            event.preventDefault()
            setAppliedQuery(query)
          }}
        >
          <input
            type="search"
            placeholder="Search titles, moods, or reflections..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search journal entries"
          />
          <button type="submit">Search</button>
        </form>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <section className="journal-panel" aria-label="My Journal">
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
            max={today || undefined}
            min="1900-01-01"
            onChange={(e) => {
              setDateTouched(true)
              setEntryDate(e.target.value || localToday())
            }}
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
                {entry.dreamId ? (
                  <Link href={`/dream-mapping/${entry.dreamId}`} className="outline-btn">
                    Open this mapping
                  </Link>
                ) : null}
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
    </>
  )
}
