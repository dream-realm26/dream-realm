'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { canUseFeature, featureUpsell } from '@/lib/features'
import { RESULT_NOUN } from '@/lib/site-copy'
import { WHAT_HAPPENED_MAX, type DisplayNameChoice, type MatchRating } from '@/lib/testimonies'
import type { Plan } from '@/lib/types'
import { MatchRatingPicker } from './MatchRatingPicker'

type DreamOption = { id: string; title: string; dreamDate: string }

export function SharedDreamsSubmit({
  plan,
  accountName,
  dreams,
}: {
  plan: Plan
  accountName: string
  dreams: DreamOption[]
}) {
  const canShare = canUseFeature(plan === 'disciple' ? 'disciple' : plan === 'seeker' ? 'seeker' : 'free', 'publicTestimony')
  const [dreamId, setDreamId] = useState(dreams[0]?.id ?? '')
  const [displayChoice, setDisplayChoice] = useState<DisplayNameChoice>('anonymous')
  const [whatHappened, setWhatHappened] = useState('')
  const [matchRating, setMatchRating] = useState<MatchRating | null>(null)
  const [consent, setConsent] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const router = useRouter()

  const firstName = accountName.trim().split(/\s+/).filter(Boolean)[0] ?? ''
  const initials = useMemo(
    () =>
      accountName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0]?.toUpperCase())
        .filter(Boolean)
        .join('.'),
    [accountName],
  )

  if (!canShare) {
    return <p className="feature-upsell">{featureUpsell('publicTestimony')}</p>
  }

  if (!dreams.length) {
    return <p className="sub">Save a dream {RESULT_NOUN} first, then you can offer it for public review.</p>
  }

  async function submit() {
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/testimonies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamId, displayChoice, consent, whatHappened, matchRating }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'This shared dream could not be submitted.')
        return
      }
      setConsent(false)
      setWhatHappened('')
      setMatchRating(null)
      setMessage('Saved as pending. It stays private until it is reviewed.')
      router.refresh()
    } catch {
      setMessage('This shared dream could not be submitted.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="testimony-card shared-dreams-submit">
      <h2 className="page-heading" style={{ fontSize: '1.2rem' }}>Share a dream</h2>
      <p className="sub">
        Signed-in members 18 and older may offer a saved dream and its {RESULT_NOUN} for public display.
        Nothing appears until it is approved.
      </p>
      <label htmlFor="shared-dream">Saved dream</label>
      <select id="shared-dream" value={dreamId} onChange={(e) => setDreamId(e.target.value)}>
        {dreams.map((dream) => (
          <option key={dream.id} value={dream.id}>
            {dream.title} · {dream.dreamDate}
          </option>
        ))}
      </select>
      <label htmlFor="shared-what-happened">What happened</label>
      <textarea
        id="shared-what-happened"
        className="unfold-textarea"
        value={whatHappened}
        maxLength={WHAT_HAPPENED_MAX}
        required
        aria-required="true"
        onChange={(e) => setWhatHappened(e.target.value)}
      />
      <MatchRatingPicker name="shared-match" value={matchRating} onChange={setMatchRating} />
      <fieldset className="testimony-names">
        <legend>Display name</legend>
        <label>
          <input type="radio" name="shared-display" checked={displayChoice === 'first'} onChange={() => setDisplayChoice('first')} disabled={!firstName} />
          First name{firstName ? ` (${firstName})` : ''}
        </label>
        <label>
          <input type="radio" name="shared-display" checked={displayChoice === 'initials'} onChange={() => setDisplayChoice('initials')} disabled={!initials} />
          Initials{initials ? ` (${initials}.)` : ''}
        </label>
        <label>
          <input type="radio" name="shared-display" checked={displayChoice === 'anonymous'} onChange={() => setDisplayChoice('anonymous')} />
          Anonymous
        </label>
      </fieldset>
      <label className="account-opt-in">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        I allow Dream Realm to show this dream and Dream Mapping publicly.
      </label>
      <button
        type="button"
        className="gold-btn"
        onClick={() => void submit()}
        disabled={busy || !consent || !dreamId || !whatHappened.trim() || !matchRating}
      >
        Submit for review
      </button>
      {message ? <p className="calm-notice" role="status">{message}</p> : null}
    </section>
  )
}
