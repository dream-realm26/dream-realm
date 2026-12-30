'use client'

import { useEffect, useState } from 'react'
import { localToday } from '@/lib/dates'

/** Browser-local calendar day. Empty until mount so a UTC server render cannot lock in tomorrow. */
export function useLocalToday(): string {
  const [today, setToday] = useState('')

  useEffect(() => {
    setToday(localToday())
  }, [])

  return today
}
