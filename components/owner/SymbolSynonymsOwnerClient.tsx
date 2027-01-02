'use client'

import { useMemo, useState } from 'react'
import type { SymbolSynonymGroup, SynonymHistoryEntry, SynonymMapDocument } from '@/lib/symbol-synonyms'
import type { SymbolWordReview } from '@/lib/symbol-review'

const REVIEW_RULE =
  'Keep a word merged when it is the same Hebrew or Greek word, or just a modern term for the same thing. Split it when Hebrew and Greek use different words, then add the Hebrew and Greek words with meanings for the word-study note.'

type PendingChange = {
  summary: string
  next: SynonymMapDocument
  review?: { action: 'approve-word' | 'new-symbol' | 'reject-word'; word: string; group?: string }
}

function cloneMap(map: SynonymMapDocument): SynonymMapDocument {
  return {
    groups: map.groups.map((group) => ({
      canonical: group.canonical,
      variants: [...group.variants],
      wordStudy: group.wordStudy
        ? {
            related: group.wordStudy.related,
            hebrew: group.wordStudy.hebrew.map((entry) => ({ ...entry })),
            greek: group.wordStudy.greek.map((entry) => ({ ...entry })),
          }
        : undefined,
    })),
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
  initialReviews,
}: {
  initialMap: SynonymMapDocument
  initialHistory: SynonymHistoryEntry[]
  initialReviews: SymbolWordReview[]
}) {
  const [map, setMap] = useState(initialMap)
  const [history, setHistory] = useState(initialHistory)
  const [reviews, setReviews] = useState(initialReviews)
  const [reviewGroups, setReviewGroups] = useState<Record<string, string>>({})
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<PendingChange | null>(null)
  const [newCanonical, setNewCanonical] = useState('')
  const [newWords, setNewWords] = useState('')
  const [wordDrafts, setWordDrafts] = useState<Record<string, string>>({})
  const [renameDrafts, setRenameDrafts] = useState<Record<string, string>>({})
  const [moveTargets, setMoveTargets] = useState<Record<string, string>>({})
  const [splitPrompt, setSplitPrompt] = useState('')
  const [studyDrafts, setStudyDrafts] = useState<Record<string, { related: string; hebrew: string; greek: string }>>({})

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
    if (Array.isArray(data.reviews)) setReviews(data.reviews)
    setPending(null)
    setMessage('Saved. Your Patterns will use this map now.')
  }

  async function reviewAction(action: 'approve-word' | 'new-symbol' | 'reject-word', word: string, group?: string) {
    setBusy(true)
    setMessage('')
    const res = await fetch('/api/owner/symbol-synonyms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, word, group }),
    })
    const data = await res.json()
    setBusy(false)
    if (!res.ok) {
      setMessage(data.error || 'That word could not be updated.')
      return
    }
    setMap(data.map)
    setHistory(data.history)
    setReviews(data.reviews ?? [])
    if (action === 'new-symbol') {
      setSplitPrompt(
        `You added ${word} as its own symbol. If Hebrew and Greek use different words from a related symbol, add the Hebrew and Greek words with meanings for the word-study note. Keep it merged, with no note, when it is the same original word or just a modern term for the same thing.`,
      )
    }
    setPending(null)
    setMessage(action === 'reject-word' ? 'That word is hidden from the review list.' : 'Saved. Your Patterns will use this map now.')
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
    setSplitPrompt(
      `You moved "${word}" from ${group.canonical} to ${destination}. If these are different original words in both Hebrew and Greek, add the Hebrew and Greek words for the note. Keep them merged, with no note, when they are the same original word or when one is just a modern term for the same thing.`,
    )
    propose(`Move "${word}" from ${group.canonical} to ${destination}.`, next)
  }

  function studyLines(value: string) {
    return value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [transliteration = '', strongs = '', ...meaning] = line.split('|').map((part) => part.trim())
        return { transliteration, strongs, meaning: meaning.join(' | ') }
      })
  }

  function reviewWordStudy(group: SymbolSynonymGroup) {
    const draft = studyDrafts[group.canonical] ?? {
      related: group.wordStudy?.related ?? '',
      hebrew: (group.wordStudy?.hebrew ?? []).map((entry) => `${entry.transliteration} | ${entry.strongs} | ${entry.meaning}`).join('\n'),
      greek: (group.wordStudy?.greek ?? []).map((entry) => `${entry.transliteration} | ${entry.strongs} | ${entry.meaning}`).join('\n'),
    }
    const next = cloneMap(map)
    const target = next.groups.find((item) => item.canonical === group.canonical)
    if (!target) return
    const hebrew = studyLines(draft.hebrew)
    const greek = studyLines(draft.greek)
    target.wordStudy = hebrew.length || greek.length
      ? { related: draft.related.trim(), hebrew, greek }
      : undefined
    setSplitPrompt('')
    propose(`Update the word-study note for ${group.canonical}.`, next)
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
      {splitPrompt ? <p className="synonym-message" role="status">{splitPrompt}</p> : null}

      <section className="synonym-review">
        <h2>New words to review</h2>
        <p className="synonym-review-rule">{REVIEW_RULE}</p>
        {reviews.length === 0 ? <p>No new words are waiting for review.</p> : null}
        <ul>
          {reviews.map((item) => {
            const chosen = reviewGroups[item.word] ?? item.suggestedGroup ?? ''
            return (
              <li key={item.word}>
                <div>
                  <strong>{item.word}</strong>
                  <span>
                    Seen {item.count} {item.count === 1 ? 'time' : 'times'}.
                    {item.kjvMatch ? ' The KJV has this word.' : ' The KJV does not have this word.'}
                    {item.suggestedGroup ? ` Suggested symbol: ${item.suggestedGroup}.` : ' No suggested symbol.'}
                  </span>
                </div>
                <label>
                  Add to symbol
                  <select
                    value={chosen}
                    onChange={(event) => setReviewGroups((current) => ({ ...current, [item.word]: event.target.value }))}
                    aria-label={`Choose a symbol for ${item.word}`}
                  >
                    <option value="">Choose a symbol</option>
                    {map.groups.map((group) => (
                      <option key={group.canonical} value={group.canonical}>
                        {group.canonical}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="synonym-review-actions">
                  <button
                    type="button"
                    className="gold-btn"
                    disabled={busy || !chosen}
                    onClick={() =>
                      setPending({
                        summary: `Add "${item.word}" to ${chosen}.`,
                        next: map,
                        review: { action: 'approve-word', word: item.word, group: chosen },
                      })
                    }
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="outline-btn"
                    disabled={busy}
                    onClick={() =>
                      setPending({
                        summary: `Make "${item.word}" its own symbol.`,
                        next: map,
                        review: { action: 'new-symbol', word: item.word },
                      })
                    }
                  >
                    New symbol
                  </button>
                  <button
                    type="button"
                    className="outline-btn"
                    disabled={busy}
                    onClick={() =>
                      setPending({
                        summary: `Hide "${item.word}" from the review list.`,
                        next: map,
                        review: { action: 'reject-word', word: item.word },
                      })
                    }
                  >
                    Reject
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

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
            <div className="synonym-word-study">
              <p>Word-study note. Leave blank when the words stay merged.</p>
              <label>
                Related symbol
                <input
                  value={studyDrafts[group.canonical]?.related ?? group.wordStudy?.related ?? ''}
                  onChange={(event) =>
                    setStudyDrafts((current) => ({
                      ...current,
                      [group.canonical]: {
                        related: event.target.value,
                        hebrew: current[group.canonical]?.hebrew ?? (group.wordStudy?.hebrew ?? []).map((entry) => `${entry.transliteration} | ${entry.strongs} | ${entry.meaning}`).join('\n'),
                        greek: current[group.canonical]?.greek ?? (group.wordStudy?.greek ?? []).map((entry) => `${entry.transliteration} | ${entry.strongs} | ${entry.meaning}`).join('\n'),
                      },
                    }))
                  }
                />
              </label>
              <label>
                Hebrew words, one per line: transliteration | Strong&apos;s | meaning
                <textarea
                  value={studyDrafts[group.canonical]?.hebrew ?? (group.wordStudy?.hebrew ?? []).map((entry) => `${entry.transliteration} | ${entry.strongs} | ${entry.meaning}`).join('\n')}
                  onChange={(event) =>
                    setStudyDrafts((current) => ({
                      ...current,
                      [group.canonical]: {
                        related: current[group.canonical]?.related ?? group.wordStudy?.related ?? '',
                        hebrew: event.target.value,
                        greek: current[group.canonical]?.greek ?? (group.wordStudy?.greek ?? []).map((entry) => `${entry.transliteration} | ${entry.strongs} | ${entry.meaning}`).join('\n'),
                      },
                    }))
                  }
                />
              </label>
              <label>
                Greek words, one per line: transliteration | Strong&apos;s | meaning
                <textarea
                  value={studyDrafts[group.canonical]?.greek ?? (group.wordStudy?.greek ?? []).map((entry) => `${entry.transliteration} | ${entry.strongs} | ${entry.meaning}`).join('\n')}
                  onChange={(event) =>
                    setStudyDrafts((current) => ({
                      ...current,
                      [group.canonical]: {
                        related: current[group.canonical]?.related ?? group.wordStudy?.related ?? '',
                        hebrew: current[group.canonical]?.hebrew ?? (group.wordStudy?.hebrew ?? []).map((entry) => `${entry.transliteration} | ${entry.strongs} | ${entry.meaning}`).join('\n'),
                        greek: event.target.value,
                      },
                    }))
                  }
                />
              </label>
              <button type="button" className="outline-btn" onClick={() => reviewWordStudy(group)}>
                Review word-study note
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
            <p>
              {pending.review?.action === 'reject-word'
                ? 'The word will be hidden from this list. The synonym map will stay the same.'
                : pending.review
                  ? 'This changes the synonym map only after you save.'
                  : `${pending.next.groups.length} groups will be saved.`}
            </p>
            <div className="synonym-confirm-actions">
              <button
                type="button"
                className="gold-btn"
                disabled={busy}
                onClick={() => {
                  if (pending.review) {
                    void reviewAction(pending.review.action, pending.review.word, pending.review.group)
                    return
                  }
                  void savePending()
                }}
              >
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
