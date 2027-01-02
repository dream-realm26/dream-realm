import Link from 'next/link'
import { AccountResetCard } from '@/components/owner/AccountResetCard'
import { AdminSettingsForm } from '@/components/owner/AdminSettingsForm'
import { MemberShell } from '@/components/owner/MemberShell'
import {
  loadAiSpending,
  loadDatabaseSize,
  loadErrors,
  loadImageCreditsMonth,
  loadMappingActivity,
  loadMembersRevenue,
  loadSharedDreams,
  loadTopSymbols,
  loadTraffic,
  NO_DATA,
  safeLoad,
} from '@/lib/admin-monitor'
import { formatUsd } from '@/lib/ai-prices'
import { formatDreamImageRevenue } from '@/lib/dream-image-credits'
import {
  chicagoPeriodStart,
  EMAIL_USAGE_ALERT_TEXT,
  emailUsageAlert,
  RESEND_FREE_DAILY_LIMIT,
  RESEND_FREE_MONTHLY_LIMIT,
} from '@/lib/email-usage'
import { isOwnerEmail } from '@/lib/marketing'
import { pageMetadata } from '@/lib/page-metadata'
import { requireOwnerOrNotFound } from '@/lib/require-owner'
import { getCurrentUser } from '@/lib/session'
import { countSuccessfulEmailsSince, getDreamImageSalesSummary } from '@/lib/store'
import { countOpenSymbolWordReviews } from '@/lib/symbol-review'

const OWNER_PAGES = [
  { href: '/owner/tester-codes', title: 'Tester Codes', description: 'Create and review codes for pre-launch testers.' },
  { href: '/owner/testimonies', title: 'Shared Dreams review', description: 'Review dreams members offered to share.' },
  { href: '/owner/marketing-export', title: 'Marketing Export', description: 'Download the list of marketing opt-in accounts.' },
  { href: '/owner/symbol-synonyms', title: 'Symbol Synonyms', description: 'Edit the words grouped under each symbol.' },
] as const

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const user = await getCurrentUser()
  if (!user || !isOwnerEmail(user.email)) {
    return { title: 'Dream Realm', robots: { index: false, follow: false } }
  }
  return {
    ...pageMetadata('Admin', 'Owner monitoring for email, AI, members, and site activity.'),
    robots: { index: false, follow: false },
  }
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default async function AdminPage() {
  await requireOwnerOrNotFound()
  const now = new Date()
  const [sales, emailsToday, emailsMonth, ai, members, credits, activity, errors, stories, symbols, database, traffic, newWords] =
    await Promise.all([
      safeLoad(() => getDreamImageSalesSummary()),
      safeLoad(() => countSuccessfulEmailsSince(chicagoPeriodStart(now, 'day'))),
      safeLoad(() => countSuccessfulEmailsSince(chicagoPeriodStart(now, 'month'))),
      safeLoad(loadAiSpending),
      safeLoad(loadMembersRevenue),
      safeLoad(loadImageCreditsMonth),
      safeLoad(loadMappingActivity),
      safeLoad(loadErrors),
      safeLoad(loadSharedDreams),
      safeLoad(loadTopSymbols),
      safeLoad(loadDatabaseSize),
      safeLoad(loadTraffic),
      safeLoad(countOpenSymbolWordReviews),
    ])

  const showEmailAlert = emailsToday != null && emailsMonth != null && emailUsageAlert(emailsToday, emailsMonth)
  const maxDay = Math.max(1, ...(activity?.days.map((item) => item.count) ?? [1]))

  return (
    <MemberShell active="/admin">
      <div className="admin-alerts">
        {showEmailAlert ? <p className="admin-email-alert" role="alert">{EMAIL_USAGE_ALERT_TEXT}</p> : null}
        {ai?.full ? (
          <p className="admin-email-alert" role="alert">AI spending has reached the monthly cap. This is a warning only.</p>
        ) : ai?.warn ? (
          <p className="admin-email-alert" role="alert">AI spending is at 80% of the monthly cap. This is a warning only.</p>
        ) : null}
        {database?.warn ? (
          <p className="admin-email-alert" role="alert">Database size is at 80% of the selected plan limit.</p>
        ) : null}
        {errors?.spike ? (
          <p className="admin-email-alert" role="alert">Errors spiked today. Review the latest messages below.</p>
        ) : null}
      </div>
      <h1 className="page-heading">Admin</h1>
      <p className="admin-lead">Owner monitoring and tools for this site.</p>

      <div className="admin-card-grid">
        <section className="admin-card" aria-labelledby="email-usage-heading">
          <h2 id="email-usage-heading">Email usage</h2>
          {emailsToday == null || emailsMonth == null ? <p>{NO_DATA}</p> : (
            <>
              <p>Today: {emailsToday} of {RESEND_FREE_DAILY_LIMIT}</p>
              <p>This month: {emailsMonth} of {RESEND_FREE_MONTHLY_LIMIT}</p>
            </>
          )}
        </section>

        <section className="admin-card" aria-labelledby="ai-spending-heading">
          <h2 id="ai-spending-heading">AI spending</h2>
          {!ai ? <p>{NO_DATA}</p> : (
            <>
              <p>Mappings today: {ai.mappingsToday}. This month: {ai.mappingsMonth}.</p>
              <p>Dream Images today: {ai.imagesToday}. This month: {ai.imagesMonth}.</p>
              <p>Estimated AI cost this month: {formatUsd(ai.costMonth)} of {formatUsd(ai.capUsd)}.</p>
              <AdminSettingsForm capUsd={ai.capUsd} dbPlan={database?.plan ?? 'free'} />
            </>
          )}
        </section>

        <section className="admin-card" aria-labelledby="members-heading">
          <h2 id="members-heading">Members and revenue</h2>
          {!members ? <p>{NO_DATA}</p> : (
            <>
              <p>Free: {members.free}</p>
              <p>Seeker monthly: {members.seekerMonth}. Seeker yearly: {members.seekerYear}.</p>
              <p>Disciple monthly: {members.discipleMonth}. Disciple yearly: {members.discipleYear}.</p>
              <p>One-time reports: {members.oneTime}</p>
              <p>New sign-ups in the last 7 days: {members.signups7d}</p>
              <p>Cancellations this month: {members.cancellationsMonth}</p>
              <p>Estimated monthly revenue: {formatUsd(members.monthlyRevenue)}</p>
            </>
          )}
        </section>

        <section className="admin-card" aria-labelledby="dream-image-sales-heading">
          <h2 id="dream-image-sales-heading">Image credits</h2>
          {!credits || !sales ? <p>{NO_DATA}</p> : (
            <>
              <p>Packs this month: 5 for $4, {credits.pack5}; 12 for $8, {credits.pack12}; 30 for $15, {credits.pack30}.</p>
              <p>Credits purchased: {credits.purchased}. Used: {credits.used}. Unused: {credits.unused}.</p>
              <p>Image revenue this month: {formatDreamImageRevenue(credits.revenueCents)}</p>
              <p>All-time packs sold: {sales.packsSold}. Revenue: {formatDreamImageRevenue(sales.revenueCents)}.</p>
            </>
          )}
        </section>

        <section className="admin-card" aria-labelledby="mapping-activity-heading">
          <h2 id="mapping-activity-heading">Mapping activity</h2>
          {!activity ? <p>{NO_DATA}</p> : (
            <>
              <ul className="admin-bars">
                {activity.days.map((item) => (
                  <li key={item.day}>
                    <span>{item.day.slice(5)}</span>
                    <span className="admin-bar-track"><span style={{ width: `${(item.count / maxDay) * 100}%` }} /></span>
                    <span>{item.count}</span>
                  </li>
                ))}
              </ul>
              <p>Free users at the 3-a-day limit today: {activity.freeLimitToday}. This month: {activity.freeLimitMonth}.</p>
            </>
          )}
        </section>

        <section className="admin-card" aria-labelledby="errors-heading">
          <h2 id="errors-heading">Errors</h2>
          {!errors ? <p>{NO_DATA}</p> : (
            <>
              <p>Failed AI calls today: {errors.aiToday}. Last 7 days: {errors.aiWeek}.</p>
              <p>Failed payments today: {errors.paymentsToday}. Last 7 days: {errors.paymentsWeek}.</p>
              <p>Failed emails today: {errors.emailsToday}. Last 7 days: {errors.emailsWeek}.</p>
              {errors.latest.length ? (
                <ul>
                  {errors.latest.map((item, index) => (
                    <li key={`${item.kind}-${index}`}>{item.kind}: {item.message}</li>
                  ))}
                </ul>
              ) : <p>No recent error messages.</p>}
            </>
          )}
        </section>

        <section className="admin-card" aria-labelledby="shared-dreams-heading">
          <h2 id="shared-dreams-heading">Shared Dreams</h2>
          {!stories ? <p>{NO_DATA}</p> : (
            <>
              <p>Pending review: {stories.pending}</p>
              <p>Average Mapping matched: {stories.average == null ? 'No ratings yet' : stories.average.toFixed(1)}</p>
              <p><Link href="/owner/testimonies">Open Shared Dreams review</Link></p>
            </>
          )}
        </section>

        <section className="admin-card" aria-labelledby="symbols-heading">
          <h2 id="symbols-heading">Top symbols</h2>
          {!symbols ? <p>{NO_DATA}</p> : (
            <>
              <p>With a biblical reference</p>
              <ul>{symbols.withReference.map((item) => <li key={item.name}>{item.name}: {item.count}</li>)}</ul>
              <p>No biblical reference</p>
              <ul>{symbols.withoutReference.map((item) => <li key={item.name}>{item.name}: {item.count}</li>)}</ul>
              <p><Link href="/owner/symbol-synonyms">Open Symbol Synonyms</Link></p>
              {newWords != null ? <p className="admin-new-words">New words: {newWords}</p> : null}
            </>
          )}
        </section>

        <section className="admin-card" aria-labelledby="database-heading">
          <h2 id="database-heading">Database size</h2>
          {!database ? <p>{NO_DATA}</p> : (
            <p>{formatBytes(database.size)} of {formatBytes(database.limit)} ({database.plan === 'pro' ? 'Pro' : 'Free'}).</p>
          )}
        </section>

        <section className="admin-card" aria-labelledby="traffic-heading">
          <h2 id="traffic-heading">Traffic</h2>
          {!traffic ? <p>{NO_DATA}</p> : (
            <>
              <p>Visitors today: {traffic.visitorsToday}. Last 7 days: {traffic.visitors7d}. Last 30 days: {traffic.visitors30d}.</p>
              <p>Page views today: {traffic.viewsToday}. Last 7 days: {traffic.views7d}. Last 30 days: {traffic.views30d}.</p>
              {traffic.source === 'first-party' ? (
                <p>Visits are counted as page loads. This log stores no visitor identity.</p>
              ) : null}
              <p>Phone {traffic.phone}%. Tablet {traffic.tablet}%. Desktop {traffic.desktop}%.</p>
              <ul>{traffic.pages.map((item) => <li key={item.path}>{item.path}: {item.count}</li>)}</ul>
            </>
          )}
          <p>
            <a href="https://vercel.com/jesus-e321/dream-realm-homepage-1/analytics">Vercel Analytics</a>
          </p>
        </section>
      </div>

      <AccountResetCard />

      <div className="admin-card-grid">
        {OWNER_PAGES.map((page) => (
          <Link key={page.href} href={page.href} className="admin-card">
            <h2>{page.title}</h2>
            <p>{page.description}</p>
            {page.href === '/owner/symbol-synonyms' && newWords != null ? (
              <p className="admin-new-words">New words: {newWords}</p>
            ) : null}
          </Link>
        ))}
      </div>
    </MemberShell>
  )
}
