'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function DeleteMappingButton({ dreamId, redirectTo }: { dreamId: string; redirectTo?: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function remove() {
    if (!confirm('Delete this Dream Mapping? This cannot be undone.')) return
    setBusy(true)
    setError('')
    const res = await fetch('/api/dreams', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: dreamId }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setBusy(false)
      setError(data.error || 'Could not delete this Dream Mapping.')
      return
    }
    if (redirectTo) router.push(redirectTo)
    else router.refresh()
  }

  return (
    <span className="delete-mapping">
      <button type="button" className="outline-btn danger" disabled={busy} onClick={() => void remove()}>
        {busy ? 'Deleting…' : 'Delete mapping'}
      </button>
      {error ? <span className="form-error">{error}</span> : null}
    </span>
  )
}
