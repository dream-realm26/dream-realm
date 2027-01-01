'use client'

import { useEffect } from 'react'

export function FaqHashOpen() {
  useEffect(() => {
    function openTarget() {
      const id = window.location.hash.replace(/^#/, '')
      if (!id) return
      const target = document.getElementById(id)
      if (target instanceof HTMLDetailsElement) target.open = true
    }

    openTarget()
    window.addEventListener('hashchange', openTarget)
    return () => window.removeEventListener('hashchange', openTarget)
  }, [])

  return null
}
