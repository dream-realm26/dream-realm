'use client'

import { useMemo, useState } from 'react'
import type { SymbolSynonymGroup, SynonymHistoryEntry, SynonymMapDocument } from '@/lib/symbol-synonyms'

type PendingChange = {
  summary: string
  next: SynonymMapDocument
}

function cloneMap(map: SynonymMapDocument): SynonymMapDocument {
  return {
    groups: map.groups.map((group) => ({ canonical: group.canonical, variants: [...group.variants] })),
    priority: [...map.priority],
  }
}

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function SymbolSynonymsOwnerClient({
  initialMap,
  initialHistory,
}: {
  initialMap: SynonymMapDocument
  initialHistory: SynonymHistoryEntry[]
}) {
  const [map, setMap] = useState(initialMap)
  const [history, setHistory] = useState(initialHistory)
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<PendingChange | null>(null)
  const [newCanonical, setNewCanonical] = useState('')
  const [newWords, setNewWords] = useState('')
  const [wordDrafts, setWordDrafts] = useState<Record<string, string>>({})
  const [renameDrafts, setRenameDrafts] = useState<Record<string, string>>({})
  const [moveTargets, setMoveTargets] = useState<Record<string, string>>({})

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return map.groups
    return map.groups.filter((group) => {
      if (group.canonical.toLowerCase().includes(needle)) return true
      return group.variants.some((word) => word.toLowerCase().includes(needle))
    })
  }, [map.groups, query])

  function propose(summary: string, next: SynonymMapDocument) {
    setMessage('')
    setPending({ summary, next })
  }

  async function savePending() {
    if (!pending) return
    setBusy(true)
    setMessage('')
    const res = await fetch('/api/owner/symbol-synonyms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        groups: pending.next.groups,
        priority: pending.next.priority,
        summary: pending.summary,
      }),
    })
    const data = await res.json()
    setBusy(false)
    if (!res.ok) {
      setMessage(data.error || 'The synonym map could not be saved.')
      return
    }
    setMap(data.map)
    setHistory(data.history)
    setPending(null)
    setMessage('Saved. Your Patterns will use this map now.')
  }

  function addGroup() {
    const canonical = newCanonical.trim()
    const variants = newWords.split(',').map((word) => word.trim()).filter(Boolean)
    if (!canonical) {
      setMessage('Enter a canonical symbol name.')
      return
    }
    const next = cloneMap(map)
    next.groups.push({ canonical, variants: variants.length ? variants : [canonical.toLowerCase()] })
    next.priority.push(canonical)
    propose(`Add the group ${canonical}.`, next)
  }

  function renameGroup(group: SymbolSynonymGroup) {
    const nextName = (renameDrafts[group.canonical] ?? group.canonical).trim()
    if (!nextName || nextName === group.canonical) return
    const next = cloneMap(map)
    const target = next.groups.find((item) => item.canonical === group.canonical)
    if (!target) return
    target.canonical = nextName
    next.priority = next.priority.map((item) => (item === group.canonical ? nextName : item))
    propose(`Rename ${group.canonical} to ${nextName}.`, next)
  }

  function addWord(group: SymbolSynonymGroup) {
    const word = (wordDrafts[group.canonical] ?? '').trim()
    if (!word) {
      setMessage('Enter a word to add.')
      return
    }
    const next = cloneMap(map)
    const target = next.groups.find((item) => item.canonical === group.canonical)
    if (!target) return
    target.variants.push(word)
    propose(`Add "${word}" to ${group.canonical}.`, next)
  }

  function removeWord(group: SymbolSynonymGroup, word: string) {
    const next = cloneMap(map)
    const target = next.groups.find((item) => item.canonical === group.canonical)
    if (!target) return
    target.variants = target.variants.filter((item) => item !== word)
    propose(`Remove "${word}" from ${group.canonical}.`, next)
  }

  function moveWord(group: SymbolSynonymGroup, word: string) {
    const destination = moveTargets[`${group.canonical}:${word}`]
    if (!destination || destination === group.canonical) return
    const next = cloneMap(map)
    const from = next.groups.find((item) => item.canonical === group.canonical)
    const to = next.groups.find((item) => item.canonical === destination)
    if (!from || !to) return
    from.variants = from.variants.filter((item) => item !== word)
    to.variants.push(word)
    propose(`Move "${word}" from ${group.canonical} to ${destination}.`, next)
  }

  function deleteGroup(group: SymbolSynonymGroup) {
    const next = cloneMap(map)
    next.groups = next.groups.filter((item) => item.canonical !== group.canonical)
    next.priority = next.priority.filter((item) => item !== group.canonical)
    propose(`Delete the group ${group.canonical}.`, next)
  }

  return (
    <div className="synonym-editor">
      <label className="synonym-search">
        Search groups
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Symbol or word" />
      </label>

      <section className="synonym-add">
        <h2>Add a group</h2>
        <label>
          Canonical symbol
          <input value={newCanonical} onChange={(event) => setNewCanonical(event.target.value)} />
        </label>
        <label>
          Words, separated by commas
          <input value={newWords} onChange={(event) => setNewWords(event.target.value)} />
        </label>
        <button type="button" className="gold-btn" onClick={addGroup}>
          Review new group
        </button>
      </section>

      {message ? <p className="synonym-message">{message}</p> : null}

      <div className="synonym-groups">
        {visible.map((group) => (
          <article key={group.canonical} className="synonym-group">
            <h2>{group.canonical}</h2>
            <div className="synonym-rename">
              <input
                value={renameDrafts[group.canonical] ?? group.canonical}
                onChange={(event) => setRenameDrafts((current) => ({ ...current, [group.canonical]: event.target.value }))}
                aria-label={`Rename ${group.canonical}`}
              />
              <button type="button" className="outline-btn" onClick={() => renameGroup(group)}>
                Review rename
              </button>
            </div>
            <ul>
              {group.variants.map((word) => (
                <li key={word}>
                  <span>{word}</span>
                  <button type="button" className="outline-btn" onClick={() => removeWord(group, word)}>
                    Remove
                  </button>
                  <select
                    value={moveTargets[`${group.canonical}:${word}`] ?? ''}
                    onChange={(event) =>
                      setMoveTargets((current) => ({ ...current, [`${group.canonical}:${word}`]: event.target.value }))
                    }
                    aria-label={`Move ${word}`}
                  >
                    <option value="">Move to…</option>
                    {map.groups
                      .filter((item) => item.canonical !== group.canonical)
                      .map((item) => (
                        <option key={item.canonical} value={item.canonical}>
                          {item.canonical}
                        </option>
                      ))}
                  </select>
                  <button type="button" className="outline-btn" onClick={() => moveWord(group, word)}>
                    Review move
                  </button>
                </li>
              ))}
            </ul>
            <div className="synonym-add-word">
              <input
                value={wordDrafts[group.canonical] ?? ''}
                onChange={(event) => setWordDrafts((current) => ({ ...current, [group.canonical]: event.target.value }))}
                placeholder="Add a word"
                aria-label={`Add a word to ${group.canonical}`}
              />
              <button type="button" className="outline-btn" onClick={() => addWord(group)}>
                Review word
              </button>
            </div>
            <button type="button" className="outline-btn" onClick={() => deleteGroup(group)}>
              Review delete
            </button>
          </article>
        ))}
      </div>

      <section className="synonym-history">
        <h2>Change history</h2>
        {history.length === 0 ? <p>No saved changes yet.</p> : null}
        <ul>
          {history.map((entry) => (
            <li key={entry.id}>
              <div>
                <strong>{entry.summary}</strong>
                <span>
                  {formatWhen(entry.createdAt)}
                  {entry.createdBy ? ` · ${entry.createdBy}` : ''}
                </span>
              </div>
              <button
                type="button"
                className="outline-btn"
                disabled={busy}
                onClick={() =>
                  setPending({
                    summary: `Restore the version from ${formatWhen(entry.createdAt)}: ${entry.summary}`,
                    next: { groups: entry.groups, priority: entry.priority },
                  })
                }
              >
                Restore
              </button>
            </li>
          ))}
        </ul>
      </section>

      {pending ? (
        <div className="synonym-confirm" role="dialog" aria-modal="true" aria-labelledby="synonym-confirm-title">
          <div className="synonym-confirm-card">
            <h2 id="synonym-confirm-title">Confirm this change</h2>
            <p>{pending.summary}</p>
            <p>{pending.next.groups.length} groups will be saved.</p>
            <div className="synonym-confirm-actions">
              <button type="button" className="gold-btn" disabled={busy} onClick={savePending}>
                Save change
              </button>
              <button type="button" className="outline-btn" disabled={busy} onClick={() => setPending(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
