'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { MatchRatingLine } from './MatchRatingLine'
import { formatDay } from '@/lib/format'
import { RESULT_NOUN_TITLE } from '@/lib/site-copy'
import {
  canMemberUnpublish,
  memberTestimonyStatusLabel,
  type PublicTestimony,
  type TestimonyStatus,
} from '@/lib/testimonies'

export type MemberSharedDream = {
  id: string
  dreamId: string
  title: string
  submittedAt: string
  displayName: string
  status: TestimonyStatus
}

const UNPUBLISH_CONFIRM =
  'Remove this dream from Shared Dreams? Your dream and its mapping stay saved in your account.'

export function SharedDreamsBoard({
  signedIn,
  memberItems: initialMemberItems,
  stories: initialStories,
  children,
}: {
  signedIn: boolean
  memberItems: MemberSharedDream[]
  stories: PublicTestimony[]
  children: ReactNode
}) {
  const router = useRouter()
  const [memberItems, setMemberItems] = useState(initialMemberItems)
  const [stories, setStories] = useState(initialStories)
  const [confirmId, setConfirmId] = useState('')
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setMemberItems(initialMemberItems)
    setStories(initialStories)
  }, [initialMemberItems, initialStories])

  async function unpublish(item: MemberSharedDream) {
    setBusyId(item.id)
    setError('')
    try {
      const res = await fetch('/api/testimonies', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamId: item.dreamId }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'This dream could not be unpublished.')
        return
      }
      setMemberItems((current) =>
        current.map((entry) => (entry.id === item.id ? { ...entry, status: 'withdrawn' } : entry)),
      )
      setStories((current) => current.filter((story) => story.id !== item.id))
      setConfirmId('')
      router.refresh()
    } catch {
      setError('This dream could not be unpublished.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <>
      {signedIn ? (
        <section className="your-shared-dreams" id="your-shared-dreams" aria-labelledby="your-shared-dreams-heading">
          <h2 className="page-heading" id="your-shared-dreams-heading">Your shared dreams</h2>
          <p className="sub">You can remove a dream you shared at any time. It stays saved in your account.</p>
          {memberItems.length === 0 ? (
            <p className="lead">You haven&apos;t shared any dreams yet.</p>
          ) : (
            memberItems.map((item) => (
              <article className="testimony-card your-shared-dream" key={item.id}>
                <div className="your-shared-dream-head">
                  <h3 className="your-shared-dream-title">{item.title}</h3>
                  <span className={`shared-dream-status shared-dream-status-${item.status}`}>
                    {memberTestimonyStatusLabel(item.status)}
                  </span>
                </div>
                <p className="your-shared-dream-meta">Submitted {formatDay(item.submittedAt)}</p>
                <p className="your-shared-dream-meta">Display name: {item.displayName}</p>
                {canMemberUnpublish(item.status) ? (
                  confirmId === item.id ? (
                    <div className="your-shared-dream-confirm">
                      <p>{UNPUBLISH_CONFIRM}</p>
                      <div className="your-shared-dream-actions">
                        <button
                          type="button"
                          className="outline-btn"
                          disabled={busyId === item.id}
                          onClick={() => void unpublish(item)}
                        >
                          {busyId === item.id ? 'Unpublishing…' : 'Unpublish my dream'}
                        </button>
                        <button
                          type="button"
                          className="outline-btn"
                          disabled={busyId === item.id}
                          onClick={() => setConfirmId('')}
                        >
                          Keep shared
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="outline-btn"
                      onClick={() => {
                        setError('')
                        setConfirmId(item.id)
                      }}
                    >
                      Unpublish my dream
                    </button>
                  )
                ) : null}
              </article>
            ))
          )}
          {error ? <p className="form-error" role="alert">{error}</p> : null}
        </section>
      ) : null}
      {children}
      {stories.length === 0 ? (
        <p className="lead">No shared dreams are published yet.</p>
      ) : (
        stories.map((story) => (
          <article className="testimony-card" key={story.id}>
            <p className="testimony-by">{story.displayName}</p>
            <p className="dreamed-chip">{formatDay(story.dreamDate)}</p>
            <div className="section-title">THE DREAM</div>
            <p>{story.dreamText}</p>
            <div className="section-title">{RESULT_NOUN_TITLE.toUpperCase()}</div>
            <p>{story.interpretationExcerpt}</p>
            {story.whatHappened.trim() ? (
              <>
                <div className="section-title">WHAT ACTUALLY HAPPENED</div>
                <p>{story.whatHappened}</p>
              </>
            ) : null}
            <MatchRatingLine rating={story.matchRating} />
            <p className="footer-note">{RESULT_NOUN_TITLE} {formatDay(story.readingDate)}</p>
          </article>
        ))
      )}
    </>
  )
}
