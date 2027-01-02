'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { dayFromTimestamp } from '@/lib/dates'
import { formatDate, formatDay, highlightDream } from '@/lib/format'
import {
  DREAM_IMAGES_COMING_SOON,
  DREAM_IMAGES_COMING_SOON_BUTTON,
  DREAM_IMAGES_ENABLED,
} from '@/lib/dream-images'
import { audienceFromPlan, canUseFeature, type FeatureAudience } from '@/lib/features'
import { redactFreeResultForClient } from '@/lib/free-result-privacy'
import { canonicalSymbolName } from '@/lib/patterns'
import { splitWordStudyNote } from '@/lib/symbol-synonyms'
import {
  LEGACY_POSSIBLE_MEANINGS_TITLE,
  STORY_SECTION_TITLE,
} from '@/lib/interpretation-style'
import {
  alignStoryHighlights,
  hasStoryFormat,
  highlightStory,
  storyPlainText,
} from '@/lib/story-mapping'
import { shortenExcerpt } from '@/lib/testimonies'
import type { DiscipleResult, DreamRecord, FreeResult, SeekerResult, StoryHighlight } from '@/lib/types'
import { DreamImageCreditNote } from './DreamImageCreditNote'
import { DreamImageCredits } from './DreamImageCredits'
import { EphemeralDreamImage } from './EphemeralDreamImage'
import { PrayerBox, ReadingActions, SimilarDreamsBox, UnfoldNote } from './ReadingExtras'
import { OneTimeKeepMapping, OneTimeKeepNotice } from './OneTimeKeepMapping'
import { UnfoldedNoteView, UnfoldedStory } from './TestimonyShare'

function FreeSubscribeCallout() {
  return (
    <div className="free-locked-callout">
      <p>For a complete review, subscribe to Seeker or Disciple.</p>
      <Link href="/page2" className="gold-btn">
        View plans
      </Link>
    </div>
  )
}

export function FreeResultView({
  dream,
  result,
  dreamDate,
  creditsOpen = false,
}: {
  dream: string
  result: FreeResult
  dreamDate?: string
  creditsOpen?: boolean
}) {
  const publicResult = redactFreeResultForClient(result)
  const [firstSymbol, ...lockedSymbols] = publicResult.symbols

  return (
    <div className="free-result-wrap">
      <div className="free-kicker">✦ FREE MAPPING ✦</div>
      <h1>{publicResult.title}</h1>
      {dreamDate ? <p className="dreamed-on">{formatDay(dreamDate)}</p> : null}
      <div className="free-section-title">YOUR DREAM</div>
      <p className="dream-text-plain">{dream}</p>
      <div className="free-section-title">KEY SYMBOLS</div>
      {firstSymbol ? (
        <div className="free-symbols free-symbols-open">
          <div className="free-symbol">
            <strong>{firstSymbol.name}</strong>
            {firstSymbol.meaning}
            <WordStudyNote name={firstSymbol.name} />
          </div>
        </div>
      ) : null}
      {lockedSymbols.length ? (
        <div className="free-locked-symbols">
          <div className="free-symbols free-symbols-blurred" aria-hidden="true">
            {lockedSymbols.map((symbol) => (
              <div className="free-symbol" key={symbol.name}>
                <strong>{symbol.name}</strong>
                {symbol.meaning}
              </div>
            ))}
          </div>
          <FreeSubscribeCallout />
        </div>
      ) : (
        <div className="free-locked-symbols free-locked-symbols-single">
          <FreeSubscribeCallout />
        </div>
      )}
      <div className="upgrade-note">
        Free view gives a short overview and basic symbols. For Strong’s numbers, more possibilities, and saved history, see{' '}
        <Link href="/page2" className="list-link">Seeker Access</Link>. For full Hebrew & Greek studies, see{' '}
        <Link href="/page2" className="list-link">Disciple</Link>.
      </div>
      <p className="footer-note">
        This free mapping is not saved. Copy it if you wish to keep it. For study and reflection only.
      </p>
      <FreeDreamImage dream={dream} creditsOpen={creditsOpen} />
    </div>
  )
}

function FreeDreamImage({ dream, creditsOpen }: { dream: string; creditsOpen: boolean }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let cancelled = false
    void fetch('/api/dream-image')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.signedIn && data.savesImages === false) setShow(true)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])
  if (!show) return null
  return <EphemeralDreamImage dream={dream} endpoint="/api/dream-image" creditsOpen={creditsOpen} showBuy />
}

function SourceLink({ href, label }: { href?: string; label: string }) {
  if (!href) return null
  return (
    <a className="source-link" href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  )
}

function WordStudyNote({ name }: { name: string }) {
  const note = splitWordStudyNote(canonicalSymbolName(name))
  if (!note) return null
  return <p className="word-study-note">{note}</p>
}

function OriginalLanguageLines({
  symbol,
}: {
  symbol: {
    language: 'Hebrew' | 'Greek'
    originalWord: string
    transliteration: string
    strongs: string
    sourceUrl?: string
  }
}) {
  // Hide the original-language line when Bible Graphe could not verify a matching word.
  if (!symbol.strongs.trim() || !symbol.originalWord.trim()) return null
  return (
    <>
      <div className="lang">
        {symbol.language}: {symbol.originalWord} ({symbol.transliteration})
      </div>
      <div className="strong">Strong’s: {symbol.strongs}</div>
      <SourceLink href={symbol.sourceUrl} label="Bible Graphe word study" />
    </>
  )
}

function DreamText({ text, words }: { text: string; words: string[] }) {
  return (
    <p className="dream-text">
      {highlightDream(text, words).map((part, i) =>
        part.highlight ? (
          <span className="highlight" key={i}>
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </p>
  )
}

const POSSIBLE_MEANINGS_DISCLAIMER =
  'These are only possible suggestions for prayerful reflection. They are not advice, counseling, or a final word on your dream. Please seek the Lord in prayer and biblical, spiritual counsel.'

function StoryParagraph({
  text,
  highlights,
}: {
  text: string
  highlights: StoryHighlight[]
}) {
  return (
    <p className="story-paragraph">
      {highlightStory(text, highlights).map((part, index) =>
        part.highlight ? (
          <span key={index}>
            <span className="highlight">{part.text}</span>
            {part.originalWord ? <span className="story-original-word"> ({part.originalWord})</span> : null}
          </span>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </p>
  )
}

function PossibleMeaningsBox({
  result,
}: {
  result: SeekerResult | DiscipleResult
}) {
  const story = hasStoryFormat(result)
  const paragraphs = story ? (result.storyParagraphs ?? []).filter((paragraph) => paragraph.trim()) : []
  const highlights = story
    ? alignStoryHighlights(result.storyHighlights ?? [], result.symbols, paragraphs.join(' '))
    : []

  return (
    <section className="possible-meanings-box">
      <div className="section-title">{story ? STORY_SECTION_TITLE : LEGACY_POSSIBLE_MEANINGS_TITLE}</div>
      <p className="possible-meanings-callout">{POSSIBLE_MEANINGS_DISCLAIMER}</p>
      {story ? (
        paragraphs.map((paragraph, index) => (
          <StoryParagraph key={index} text={paragraph} highlights={highlights} />
        ))
      ) : (
        <p className="interpretation">{storyPlainText(result)}</p>
      )}
    </section>
  )
}

export function SeekerResultView({
  dream,
  audience = 'seeker',
  shared = false,
  accountName = '',
  creditsLeft = 0,
  dreamImagesEnabled = DREAM_IMAGES_ENABLED,
  creditsOpen = false,
  existingImage = null,
}: {
  dream: DreamRecord
  audience?: FeatureAudience
  shared?: boolean
  accountName?: string
  creditsLeft?: number
  dreamImagesEnabled?: boolean
  creditsOpen?: boolean
  existingImage?: string | null
}) {
  const result = dream.result as SeekerResult
  const [unfoldNote, setUnfoldNote] = useState(dream.unfoldNote ?? '')
  const [image, setImage] = useState(existingImage)
  const [credits, setCredits] = useState(creditsLeft)
  const [imageError, setImageError] = useState('')
  const [imageNotice, setImageNotice] = useState('')
  const [imageLoading, setImageLoading] = useState(false)

  async function makeImage() {
    if (!dreamImagesEnabled) return
    setImageLoading(true)
    setImageError('')
    setImageNotice('')
    try {
      const res = await fetch('/api/dream-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamId: dream.id }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.notice) {
          setImageNotice(data.notice)
          return
        }
        setImageError(data.error || 'The dream image could not be created just now.')
        return
      }
      setImage(data.imageDataUrl)
      if (typeof data.creditsLeft === 'number') setCredits(data.creditsLeft)
    } catch {
      setImageError('The dream image could not be created just now.')
    } finally {
      setImageLoading(false)
    }
  }
  return (
    <div className="print-reading">
      <div className="result-header">✦ SEEKER MAPPING ✦</div>
      {shared ? <h2 className="result-title">Mapping: {dream.title}</h2> : <h1 className="result-title">Mapping: {dream.title}</h1>}
      <p className="dreamed-chip">{formatDay(dream.dreamDate)}</p>
      {!shared ? <ReadingActions audience={audience} dreamId={dream.id} /> : null}
      <div className="meta">
        Mapped on {formatDate(dream.createdAt)} &nbsp;|&nbsp; Seeker Access
      </div>
      <div className="section-title">YOUR DREAM</div>
      <DreamText text={dream.dreamText} words={result.highlightWords} />
      <div className="section-title">SYMBOLS</div>
      <div className="notes-grid">
        {result.symbols.map((symbol) => (
          <div className="note-card" key={symbol.name}>
            <h4>{symbol.name.toUpperCase()}</h4>
            <OriginalLanguageLines symbol={symbol} />
            <div className="meaning">{symbol.meaning}</div>
            <WordStudyNote name={symbol.name} />
            <div className="possibilities">Possibilities: {symbol.possibilities}</div>
          </div>
        ))}
      </div>
      {canUseFeature(audience, 'scriptureComparison') ? <SimilarDreamsBox items={result.similarDreams} /> : null}
      {canUseFeature(audience, 'prayer') ? <PrayerBox prayer={result.prayer} /> : null}
      {shared ? <UnfoldedNoteView note={dream.unfoldNote} /> : null}
      {!shared ? (
        <UnfoldedStory
          dreamId={dream.id}
          unfoldNote={unfoldNote}
          dreamText={dream.dreamText}
          interpretationExcerpt={shortenExcerpt(storyPlainText(result))}
          dreamDate={dream.dreamDate}
          readingDate={dayFromTimestamp(dream.createdAt)}
          accountName={accountName}
          audience={audience}
        />
      ) : null}
      <div className="upgrade-note">
        Seeker view shows Strong’s numbers and short possibilities. For full Hebrew & Greek studies, multiple Scripture references, and reflection points, see the Disciple Account.
      </div>
      <p className="footer-note">Strong’s numbers from the Hebrew and Greek originals. For study and reflection only.</p>
      {!shared ? (
        <div className="dream-image-box no-print">
          {dreamImagesEnabled ? (
            <button className="gold-btn" type="button" onClick={() => void makeImage()} disabled={imageLoading || credits <= 0}>
              {imageLoading ? 'Creating Dream Image...' : 'Create Dream Image'}
            </button>
          ) : (
            <button className="gold-btn dream-image-coming-soon" type="button" disabled aria-disabled="true">
              {DREAM_IMAGES_COMING_SOON_BUTTON}
            </button>
          )}
          {!dreamImagesEnabled ? <p className="footer-note">{DREAM_IMAGES_COMING_SOON}</p> : null}
          <DreamImageCreditNote credits={credits} plan="seeker" />
          <DreamImageCredits credits={credits} canBuy creditsOpen={creditsOpen} showBalance={false} />
          {imageNotice ? <p className="calm-notice" role="status">{imageNotice}</p> : null}
          {imageError ? <p className="form-error">{imageError}</p> : null}
          {image ? <img src={image} alt="Dream image" /> : null}
        </div>
      ) : null}
      <PossibleMeaningsBox result={result} />
      {!shared ? (
        <UnfoldNote dreamId={dream.id} initialNote={dream.unfoldNote ?? ''} audience={audience} onSaved={setUnfoldNote} />
      ) : null}
    </div>
  )
}

export function DiscipleResultView({
  dreamText,
  result,
  createdAt,
  dreamDate,
  oneTime,
  dreamId,
  imagesLeft,
  dreamImagesEnabled = DREAM_IMAGES_ENABLED,
  creditsOpen = false,
  existingImage,
  unfoldNote = '',
  audience,
  shared = false,
  accountName = '',
}: {
  dreamText: string
  result: DiscipleResult
  createdAt: string
  dreamDate?: string
  oneTime?: boolean
  dreamId?: string
  imagesLeft?: number
  dreamImagesEnabled?: boolean
  creditsOpen?: boolean
  existingImage?: string | null
  unfoldNote?: string
  audience?: FeatureAudience
  shared?: boolean
  accountName?: string
}) {
  const featureAudience = audience ?? (oneTime ? 'one-time' : 'disciple')
  const [savedUnfoldNote, setSavedUnfoldNote] = useState(unfoldNote)
  const [image, setImage] = useState(existingImage ?? null)
  const [left, setLeft] = useState(imagesLeft ?? 0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  async function makeImage() {
    if (!dreamImagesEnabled || !dreamId) return
    setLoading(true)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/dream-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamId }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.notice) {
          setNotice(data.notice)
          return
        }
        setError(data.error || 'The dream image could not be created just now.')
        return
      }
      setImage(data.imageDataUrl)
      if (typeof data.creditsLeft === 'number') setLeft(data.creditsLeft)
    } catch {
      setError('The dream image could not be created just now.')
    } finally {
      setLoading(false)
    }
  }

  const scriptures = result.symbols.flatMap((symbol) => symbol.scriptures)

  return (
    <div className="print-reading">
      <div className="result-header">✦ DREAM MAPPING RESULT ✦</div>
      {shared ? <h2 className="result-title">Mapping: {result.title}</h2> : <h1 className="result-title">Mapping: {result.title}</h1>}
      {dreamDate ? <p className="dreamed-chip">{formatDay(dreamDate)}</p> : null}
      {oneTime && !shared ? <OneTimeKeepNotice /> : null}
      {oneTime && !shared ? (
        <OneTimeKeepMapping
          payload={{
            dream: dreamText,
            dreamDate,
            createdAt,
            result,
          }}
        />
      ) : null}
      {!shared ? <ReadingActions audience={featureAudience} dreamId={dreamId} /> : null}
      <div className="meta">
        Mapped on {formatDate(createdAt)} &nbsp;|&nbsp; Scripture Anchor: {result.scriptureAnchor}
        {result.scriptureAnchorQuote ? <> — {result.scriptureAnchorQuote}</> : null}{' '}
        <SourceLink href={result.scriptureAnchorUrl} label="Bible Graphe" />
      </div>
      <div className="section-title">YOUR DREAM</div>
      <DreamText text={dreamText} words={result.highlightWords} />
      <div className="section-title">SYMBOLS</div>
      <div className="notes-grid">
        {result.symbols.map((symbol) => (
          <div className="note-card" key={symbol.name}>
            <h4>{symbol.name.toUpperCase()}</h4>
            <OriginalLanguageLines symbol={symbol} />
            <div className="meaning">{symbol.meaning}</div>
            <WordStudyNote name={symbol.name} />
            <ul className="scripture-list">
              {symbol.scriptures.map((item) => (
                <li key={item.reference}>
                  <strong>{item.reference}</strong> — {item.quote}{' '}
                  <SourceLink href={item.sourceUrl} label="Bible Graphe" />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {scriptures.length ? (
        <>
          <div className="section-title">SCRIPTURE REFERENCES</div>
          <ul className="scripture-list reading-scriptures">
            {scriptures.map((item) => (
              <li key={`${item.reference}-${item.quote}`}>
                <strong>{item.reference}</strong> — {item.quote}{' '}
                <SourceLink href={item.sourceUrl} label="Bible Graphe" />
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {result.relatedPassages?.length ? (
        <>
          <div className="section-title">RELATED PASSAGES</div>
          <ul className="scripture-list reading-scriptures">
            {result.relatedPassages.map((item) => (
              <li key={`${item.reference}-${item.quote}`}>
                <strong>{item.reference}</strong> — {item.quote}{' '}
                <SourceLink href={item.sourceUrl} label="Bible Graphe" />
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {canUseFeature(featureAudience, 'scriptureComparison') ? <SimilarDreamsBox items={result.similarDreams} /> : null}
      {canUseFeature(featureAudience, 'prayer') ? <PrayerBox prayer={result.prayer} /> : null}
      {shared ? <UnfoldedNoteView note={unfoldNote} /> : null}
      {!shared && dreamId ? (
        <UnfoldedStory
          dreamId={dreamId}
          unfoldNote={savedUnfoldNote}
          dreamText={dreamText}
          interpretationExcerpt={shortenExcerpt(storyPlainText(result))}
          dreamDate={dreamDate ?? dayFromTimestamp(createdAt)}
          readingDate={dayFromTimestamp(createdAt)}
          accountName={accountName}
          audience={featureAudience}
        />
      ) : null}
      {!oneTime && dreamId && !shared ? (
        <div className="dream-image-box no-print">
          {dreamImagesEnabled ? (
            <>
              <button className="gold-btn" type="button" onClick={makeImage} disabled={loading || left <= 0}>
                {loading ? 'Creating Dream Image...' : 'Create Dream Image'}
              </button>
            </>
          ) : (
            <>
              <button
                className="gold-btn dream-image-coming-soon"
                type="button"
                disabled
                aria-disabled="true"
              >
                {DREAM_IMAGES_COMING_SOON_BUTTON}
              </button>
              <p className="footer-note">{DREAM_IMAGES_COMING_SOON}</p>
            </>
          )}
          <DreamImageCreditNote credits={left} plan="disciple" />
          <DreamImageCredits credits={left} canBuy creditsOpen={creditsOpen} showBalance={false} />
          {notice ? <p className="calm-notice" role="status">{notice}</p> : null}
          {error ? <p className="form-error">{error}</p> : null}
          {image ? <img src={image} alt="Dream image" /> : null}
        </div>
      ) : null}
      {oneTime ? (
        <EphemeralDreamImage dream={dreamText} endpoint="/api/one-time/dream-image" creditsOpen={creditsOpen} showBuy={false} />
      ) : null}
      {oneTime ? (
        <p className="footer-note">
          This Dream Mapping is not saved on the site. Email it or download the PDF if you want to keep it. If you want to save reports on this website,{' '}
          <Link href="/sign-up" className="list-link">sign up for the Disciple Account</Link>.
        </p>
      ) : (
        <p className="footer-note">
          Strong’s numbers from the Hebrew and Greek originals. Mappings are spiritual and symbolic, not exhaustive.
        </p>
      )}
      <PossibleMeaningsBox result={result} />
      {!shared && dreamId ? (
        <UnfoldNote dreamId={dreamId} initialNote={unfoldNote} audience={featureAudience} onSaved={setSavedUnfoldNote} />
      ) : null}
    </div>
  )
}

export function StoredResultLoader({ kind, creditsOpen = false }: { kind: 'free' | 'one-time'; creditsOpen?: boolean }) {
  const [payload, setPayload] = useState<{
    dream: string
    result: FreeResult | DiscipleResult
    dreamDate?: string
    createdAt: string
  } | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem('dream-realm-result')
    if (raw) {
      try {
        setPayload(JSON.parse(raw))
      } catch {
        setPayload(null)
      }
    }
    setReady(true)
  }, [])

  if (!ready) return null

  if (!payload) {
    const startHref = kind === 'free' ? '/free' : '/one-time'
    return (
      <div className="owner-container">
        <p className="setup-note">No mapping is ready to show. Please enter a dream first.</p>
        <p className="result-empty-actions">
          <Link href={startHref} className="list-link">Start a new mapping</Link>
          <Link href="/page2" className="list-link">View plans</Link>
        </p>
      </div>
    )
  }

  if (kind === 'free') {
    return <FreeResultView dream={payload.dream} result={payload.result as FreeResult} dreamDate={payload.dreamDate} creditsOpen={creditsOpen} />
  }

  return (
    <div className="owner-container wide">
      <DiscipleResultView
        dreamText={payload.dream}
        result={payload.result as DiscipleResult}
        createdAt={payload.createdAt}
        dreamDate={payload.dreamDate}
        oneTime
        creditsOpen={creditsOpen}
        audience="one-time"
      />
    </div>
  )
}
