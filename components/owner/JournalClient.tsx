'use client'

import { useMemo, useState } from 'react'
import { formatDate } from '@/lib/format'
import type { DreamRecord, JournalRecord } from '@/lib/types'

export function JournalClient({
  plan,
  initialEntries,
  dreams,
  patterns,
}: {
  plan: 'seeker' | 'disciple'
  initialEntries: JournalRecord[]
  dreams: DreamRecord[]
  patterns: { name: string; detail: string }[]
}) {
  const [entries, setEntries] = useState(initialEntries)
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    const dreamHits = dreams.filter(
      (d) =>
        d.dreamText.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        JSON.stringify(d.result).toLowerCase().includes(q),
    )
    return entries.filter(
      (entry) =>
        entry.body.toLowerCase().includes(q) ||
        entry.title.toLowerCase().includes(q) ||
        dreamHits.length > 0,
    )
  }, [dreams, entries, query])

  async function save() {
    setError('')
    const res = await fetch('/api/journal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: draft }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Could not save the entry.')
      return
    }
    setEntries((current) => [data.entry, ...current])
    setDraft('')
  }

  return (
    <>
      <h2 className="page-heading">
        Journal <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>({plan === 'disciple' ? 'Disciple' : 'Seeker'})</span>
      </h2>
      <p className="sub">Record personal notes, prayers, and reflections alongside your dreams.</p>

      <div className="search-box">
        <h3>Research Past Dreams</h3>
        <p>Search for specific symbols, words, or themes.</p>
        <div className="search-row">
          <input
            type="text"
            placeholder="Search symbols, words, or themes (e.g. door, water, house)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button">Search</button>
        </div>
      </div>

      {plan === 'disciple' ? (
        <div className="connections">
          <h3>Recurring Patterns (auto-detected)</h3>
          <p style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '0.6rem' }}>
            The API reviews your saved dreams and journal for repeated symbols.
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

      <div className="new-entry">
        <h3>New Journal Entry</h3>
        <textarea
          placeholder="Write a reflection, prayer, or note..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="button" onClick={save}>
          Save Entry
        </button>
        {error ? <p className="form-error">{error}</p> : null}
      </div>

      {filtered.map((entry) => (
        <div className="entry" key={entry.id}>
          <div className="entry-date">{formatDate(entry.createdAt)}</div>
          <div className="entry-title">{entry.title}</div>
          <p className="entry-preview">{openId === entry.id ? entry.body : entry.body.slice(0, 180)}</p>
          <button type="button" className="entry-link" style={{ background: 'none', border: 'none', padding: 0 }} onClick={() => setOpenId(openId === entry.id ? null : entry.id)}>
            {openId === entry.id ? 'Hide full entry' : 'View full entry →'}
          </button>
        </div>
      ))}
    </>
  )
}
