'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PublicMemberFrame } from './PublicMemberFrame'
import { SharedDreamsBoard, type MemberSharedDream } from './SharedDreamsBoard'
import { SharedDreamsSubmit } from './SharedDreamsSubmit'
import { TESTIMONY_PUBLIC_NOTE, type PublicTestimony } from '@/lib/testimonies'
import type { Plan } from '@/lib/types'

type MemberPayload = {
  signedIn: boolean
  plan?: Plan
  name?: string
  dreams?: Array<{ id: string; title: string; dreamDate: string }>
  items?: MemberSharedDream[]
}

export function SharedDreamsLive({ stories }: { stories: PublicTestimony[] }) {
  const [member, setMember] = useState<MemberPayload>({ signedIn: false })

  useEffect(() => {
    let cancelled = false
    void fetch('/api/testimonies')
      .then(async (res) => {
        if (res.status === 401) return { signedIn: false }
        return res.json()
      })
      .then((data: MemberPayload) => {
        if (!cancelled) setMember(data)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  const canShare = member.plan === 'seeker' || member.plan === 'disciple'
  return (
    <PublicMemberFrame active="/shared-dreams">
      <div className="owner-container wide">
        <h1 className="page-title">Shared Dreams</h1>
        <p className="lead">{TESTIMONY_PUBLIC_NOTE}</p>
        <SharedDreamsBoard signedIn={member.signedIn} memberItems={member.items ?? []} stories={stories}>
          {member.signedIn ? (
            <SharedDreamsSubmit
              plan={member.plan ?? 'none'}
              accountName={member.name ?? ''}
              dreams={canShare ? member.dreams ?? [] : []}
            />
          ) : (
            <p className="lead">
              <Link href="/sign-in?next=/shared-dreams">Sign in</Link> to offer a saved dream for public review.
              Shared Dreams is for members 18 and older.
            </p>
          )}
        </SharedDreamsBoard>
      </div>
    </PublicMemberFrame>
  )
}
