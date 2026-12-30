'use client'

import { useMemo, useState } from 'react'
import { formatDay } from '@/lib/format'
import type { TestimonyStatus } from '@/lib/testimonies'

type OwnerTestimony = {
  id: string
  displayName: string
  displayChoice: string
  dreamText: string
  interpretationExcerpt: string
  whatHappened: string
  dreamDate: string
  readingDate: string
  status: TestimonyStatus
  createdAt: string
  reviewedAt: string | null
}

const FILTERS: Array<TestimonyStatus | 'all'> = ['pending', 'approved', 'rejected', 'unpublished', 'withdrawn', 'all']

export function TestimoniesOwnerClient({ initial }: { initial: OwnerTestimony[] }) {
  const [items, setItems] = useState(initial)
  const [filter, setFilter] = useState<TestimonyStatus | 'all'>('pending')
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const visible = useMemo(
    () => (filter === 'all' ? items : items.filter((item) => item.status === filter)),
    [filter, items],
  )
  const preview = items.find((item) => item.id === previewId) ?? null

  async function refresh() {
    const res = await fetch('/api/owner/testimonies')
    const data = await res.json()
    if (res.ok) setItems(data.testimonies)
  }

  async function review(id: string, action: 'approve' | 'reject' | 'unpublish') {
    setMessage('')
    const res = await fetch('/api/owner/testimonies', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'That testimony could not be updated.')
      return
    }
    await refresh()
  }

  return (
    <>
      <div className="testimony-filters">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            className={`outline-btn${filter === item ? ' active-filter' : ''}`}
            onClick={() => setFilter(item)}
          >
            {item === 'all' ? 'All' : item[0].toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>
      {message ? <p className="setup-note">{message}</p> : null}
      {visible.length === 0 ? <p className="lead">No testimonies in this list.</p> : null}
      {visible.map((item) => (
        <article className="account-section" key={item.id}>
          <h3>
            {item.displayName} · {item.status}
          </h3>
          <p>
            {formatDay(item.dreamDate)} · Interpretation {formatDay(item.readingDate)}
          </p>
          <p>{item.whatHappened.slice(0, 180)}{item.whatHappened.length > 180 ? '…' : ''}</p>
          <button type="button" className="outline-btn" onClick={() => setPreviewId(item.id)}>
            Preview
          </button>
          {item.status === 'pending' ? (
            <>
              <button type="button" className="outline-btn" onClick={() => void review(item.id, 'approve')}>
                Approve
              </button>
              <button type="button" className="outline-btn" onClick={() => void review(item.id, 'reject')}>
                Reject
              </button>
            </>
          ) : null}
          {item.status === 'unpublished' ? (
            <button type="button" className="outline-btn" onClick={() => void review(item.id, 'approve')}>
              Approve
            </button>
          ) : null}
          {item.status === 'approved' ? (
            <button type="button" className="outline-btn" onClick={() => void review(item.id, 'unpublish')}>
              Unpublish
            </button>
          ) : null}
        </article>
      ))}
      {preview ? (
        <article className="account-section testimony-preview">
          <h3>Preview · {preview.displayName}</h3>
          <p className="section-title">YOUR DREAM</p>
          <p>{preview.dreamText}</p>
          <p className="section-title">FROM THE INTERPRETATION</p>
          <p>{preview.interpretationExcerpt}</p>
          <p className="section-title">WHAT ACTUALLY HAPPENED</p>
          <p>{preview.whatHappened}</p>
          <p>
            {formatDay(preview.dreamDate)} · Interpretation {formatDay(preview.readingDate)}
          </p>
          <button type="button" className="outline-btn" onClick={() => setPreviewId(null)}>
            Close preview
          </button>
        </article>
      ) : null}
    </>
  )
}
