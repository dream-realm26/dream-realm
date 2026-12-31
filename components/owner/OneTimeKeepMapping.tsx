'use client'

import { useEffect, useState } from 'react'
import {
  EMAIL_UNAVAILABLE_MESSAGE,
  ONE_TIME_NOT_SAVED_NOTICE,
  mappingPdfFilename,
  type OneTimeMappingPayload,
} from '@/lib/one-time-mapping'
import { savePdfFile, loadMappingPdfFonts } from '@/lib/save-pdf-file'

export function OneTimeKeepNotice() {
  return (
    <div className="one-time-keep-notice" role="note">
      <strong>This mapping is not saved</strong>
      <p>{ONE_TIME_NOT_SAVED_NOTICE}</p>
    </div>
  )
}

export function OneTimeKeepMapping({ payload }: { payload: OneTimeMappingPayload }) {
  const [email, setEmail] = useState('')
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null)
  const [emailMessage, setEmailMessage] = useState('')
  const [emailError, setEmailError] = useState('')
  const [emailBusy, setEmailBusy] = useState(false)
  const [pdfBusy, setPdfBusy] = useState(false)
  const [pdfError, setPdfError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetch('/api/one-time/email-mapping')
      .then((res) => res.json())
      .then((data: { available?: boolean }) => {
        if (!cancelled) setEmailAvailable(Boolean(data.available))
      })
      .catch(() => {
        if (!cancelled) setEmailAvailable(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function sendEmail(event: React.FormEvent) {
    event.preventDefault()
    if (emailBusy) return
    setEmailBusy(true)
    setEmailError('')
    setEmailMessage('')
    try {
      const res = await fetch('/api/one-time/email-mapping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          dream: payload.dream,
          dreamDate: payload.dreamDate,
          createdAt: payload.createdAt,
          result: payload.result,
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string }
      if (!res.ok) {
        setEmailError(data.error || EMAIL_UNAVAILABLE_MESSAGE)
        return
      }
      setEmailMessage(data.message || 'Your Dream Mapping was sent.')
    } catch {
      setEmailError('The mapping email could not be sent just now. Please try again or download the PDF.')
    } finally {
      setEmailBusy(false)
    }
  }

  async function downloadPdf() {
    if (pdfBusy) return
    setPdfBusy(true)
    setPdfError('')
    try {
      const [{ buildOneTimeMappingPdf }, fonts] = await Promise.all([
        import('@/lib/mapping-pdf'),
        loadMappingPdfFonts(),
      ])
      const bytes = await buildOneTimeMappingPdf(payload, fonts)
      const blob = new Blob([bytes.slice()], { type: 'application/pdf' })
      await savePdfFile(blob, mappingPdfFilename(payload.dreamDate, payload.createdAt))
    } catch {
      setPdfError('The PDF could not be created just now. Please try again.')
    } finally {
      setPdfBusy(false)
    }
  }

  return (
    <section className="one-time-keep no-print" aria-labelledby="keep-mapping-title">
      <h2 id="keep-mapping-title">Keep this mapping</h2>
      <p>{ONE_TIME_NOT_SAVED_NOTICE}</p>
      <form className="one-time-email-form" onSubmit={(event) => void sendEmail(event)}>
        <label htmlFor="mapping-email">Email my mapping</label>
        <p className="one-time-keep-hint">Enter the email address that should receive the full Dream Mapping.</p>
        <input
          id="mapping-email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          disabled={emailBusy || emailAvailable === false}
        />
        <button type="submit" className="gold-btn" disabled={emailBusy || emailAvailable === false}>
          {emailBusy ? 'Sending mapping…' : 'Email my mapping'}
        </button>
      </form>
      {emailAvailable === false ? (
        <p className="calm-notice" role="status">
          {EMAIL_UNAVAILABLE_MESSAGE}
        </p>
      ) : null}
      {emailMessage ? (
        <p className="calm-notice" role="status">
          {emailMessage}
        </p>
      ) : null}
      {emailError ? (
        <p className="form-error" role="alert">
          {emailError}
        </p>
      ) : null}
      <button type="button" className="gold-btn one-time-pdf-btn" onClick={() => void downloadPdf()} disabled={pdfBusy}>
        {pdfBusy ? 'Preparing PDF…' : 'Download PDF'}
      </button>
      <p className="one-time-keep-hint">Saves a PDF file named {mappingPdfFilename(payload.dreamDate, payload.createdAt)}.</p>
      {pdfError ? (
        <p className="form-error" role="alert">
          {pdfError}
        </p>
      ) : null}
    </section>
  )
}
