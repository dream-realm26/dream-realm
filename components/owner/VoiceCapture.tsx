'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { getVoiceProvider } from '@/lib/voice'
import {
  VOICE_DENIED_MESSAGE,
  VOICE_FAILED_MESSAGE,
  VOICE_UNSUPPORTED_MESSAGE,
  type VoiceSession,
} from '@/lib/voice/types'

export function VoiceCaptureButton({
  onInsert,
  disabled,
}: {
  onInsert: (text: string) => void
  disabled?: boolean
}) {
  const labelId = useId()
  const [open, setOpen] = useState(false)
  const [supported, setSupported] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    setSupported(getVoiceProvider().isSupported())
  }, [])

  if (!supported) {
    return (
      <p className="voice-unavailable" role="status">
        {VOICE_UNSUPPORTED_MESSAGE}
      </p>
    )
  }

  return (
    <>
      <button
        type="button"
        className="voice-mic-btn"
        aria-label="Record with microphone"
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={() => {
          setMessage('')
          setOpen(true)
        }}
      >
        <span aria-hidden="true">🎙</span>
        Speak
      </button>
      {message ? (
        <p className="form-error" role="status">
          {message}
        </p>
      ) : null}
      {open ? (
        <VoiceCaptureOverlay
          labelId={labelId}
          onClose={() => setOpen(false)}
          onInsert={(text) => {
            onInsert(text)
            setOpen(false)
          }}
          onError={setMessage}
        />
      ) : null}
    </>
  )
}

function VoiceCaptureOverlay({
  labelId,
  onClose,
  onInsert,
  onError,
}: {
  labelId: string
  onClose: () => void
  onInsert: (text: string) => void
  onError: (message: string) => void
}) {
  const provider = getVoiceProvider()
  const sessionRef = useRef<VoiceSession | null>(null)
  const stopButtonRef = useRef<HTMLButtonElement | null>(null)
  const [recording, setRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [status, setStatus] = useState('Tap the gold button and speak.')

  useEffect(() => {
    stopButtonRef.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        discard()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
      sessionRef.current?.stop()
    }
    // discard is stable enough for this overlay lifetime
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function start() {
    setStatus('Listening… speak slowly.')
    try {
      const session = await provider.start({
        onTranscript(text) {
          setTranscript(text)
        },
        onError(code, message) {
          setRecording(false)
          setStatus(message)
          if (code === 'denied' || code === 'unsupported') onError(message)
        },
        onEnd() {
          setRecording(false)
        },
      })
      sessionRef.current = session
      setRecording(true)
    } catch {
      setRecording(false)
      setStatus(VOICE_FAILED_MESSAGE)
    }
  }

  function stop() {
    sessionRef.current?.stop()
    sessionRef.current = null
    setRecording(false)
    setStatus(transcript ? 'Stopped. Use this text or keep speaking.' : 'Stopped.')
  }

  function discard() {
    sessionRef.current?.stop()
    sessionRef.current = null
    onClose()
  }

  function useThis() {
    const text = transcript.trim()
    sessionRef.current?.stop()
    sessionRef.current = null
    if (!text) {
      setStatus('Nothing was captured yet. Speak first, or discard.')
      return
    }
    onInsert(text)
  }

  return (
    <div className="voice-overlay" role="dialog" aria-modal="true" aria-labelledby={labelId}>
      <div className="voice-overlay-inner">
        <p className="voice-kicker" id={labelId}>
          Just woke up
        </p>
        <p className="voice-status">{status}</p>
        <button
          ref={stopButtonRef}
          type="button"
          className={`voice-record-btn${recording ? ' recording' : ''}`}
          aria-pressed={recording}
          aria-label={recording ? 'Stop recording' : 'Start recording'}
          onClick={() => {
            if (recording) stop()
            else void start()
          }}
        >
          {recording ? 'Stop' : 'Record'}
        </button>
        <p className="voice-transcript" aria-live="polite">
          {transcript || 'Your words will appear here.'}
        </p>
        <div className="voice-actions">
          <button type="button" className="gold-btn" onClick={useThis}>
            Use this
          </button>
          <button type="button" className="outline-btn" onClick={discard}>
            Discard
          </button>
        </div>
        <p className="voice-hint">Press Escape to discard. You can edit the text afterwards.</p>
      </div>
    </div>
  )
}

export { VOICE_DENIED_MESSAGE }
