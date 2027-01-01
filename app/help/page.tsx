import type { Metadata } from 'next'
import Link from 'next/link'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'

export const metadata: Metadata = {
  title: 'Help — Dream Realm',
  description:
    'How Dream Realm works for members: accounts, Dream Mappings, Journal, Scripture Index, plans, sharing, and account settings.',
}

const TOC = [
  { href: '#gentle-note', label: 'A gentle note' },
  { href: '#account', label: 'Creating an account' },
  { href: '#new-mapping', label: 'Starting a Dream Mapping' },
  { href: '#what-mapping-includes', label: 'What a Dream Mapping includes' },
  { href: '#journal-and-mappings', label: 'Journal and Dream Mappings' },
  { href: '#scripture-index', label: 'Scripture Index' },
  { href: '#your-patterns', label: 'Your Patterns' },
  { href: '#search', label: 'Search' },
  { href: '#verse-of-the-day', label: 'Verse of the day' },
  { href: '#sharing', label: 'Shared Dreams and private sharing' },
  { href: '#export', label: 'PDF and Export My Data' },
  { href: '#dream-images', label: 'Dream Images' },
  { href: '#plans', label: 'Plans' },
  { href: '#account-settings', label: 'Account settings' },
  { href: '#mobile-menu', label: 'The Menu button' },
  { href: '#faq', label: 'Common questions' },
] as const

const FAQ = [
  {
    question: 'Do I need an account to try a Dream Mapping?',
    answer:
      'A free Dream Mapping can be started from the plans page without an account. The free result is not saved. Seeker and Disciple mappings, the Journal, Scripture Index, and saved history need an account and a paid plan.',
  },
  {
    question: 'Why can I not see a free Dream Mapping later?',
    answer:
      'A free Dream Mapping is held only in that browser session so the result page can show it. It is gone when the session ends. Copy it if you wish to keep it. Seeker and Disciple mappings are saved to the signed-in account.',
  },
  {
    question: 'What is the Date of dream field for?',
    answer:
      'The Date of dream field records the day of the dream. It starts as today, can be set to an earlier day, cannot be a future date, and cannot be earlier than 1900. A saved mapping’s dream date can also be changed later on the Dream Mapping list.',
  },
  {
    question: 'What is the difference between Journal and Dream Mapping?',
    answer:
      'Dream Mapping holds saved Dream Mappings, search, dream dates, and, on Disciple, Your Patterns. The Journal is a private place for personal reflections. Journal entries can be written, edited, dated, searched, and deleted.',
  },
  {
    question: 'Can I share a Dream Mapping with someone I trust?',
    answer:
      'Disciple members can create a private share link for one saved mapping, then copy the link or open their own email app. The link can be revoked from the mapping page. Seeker and Disciple members 18 and older can also offer a saved dream for Shared Dreams. Nothing appears publicly until it is reviewed.',
  },
  {
    question: 'How do I keep a copy of my Dream Mappings?',
    answer:
      'On a Disciple mapping, Download PDF opens the browser print dialog. A $20 one-time Dream Mapping can be emailed or saved as a PDF file. On the Account page, Export My Data downloads a Word file of saved dreams and journal entries, and Download JSON instead saves a JSON file.',
  },
  {
    question: 'Why does Dream Images say Coming soon?',
    answer:
      'Dream Images are currently coming soon for Disciple members. A saved Disciple mapping shows a disabled Create Dream Image — Coming soon button. No image is created while that notice is showing.',
  },
  {
    question: 'How do I change or cancel a plan?',
    answer:
      'Manage Subscription on the Account page opens the billing portal. Seeker and Disciple can be switched there, including monthly and yearly billing. Plan changes take effect right away. Moving to a lower plan gives a prorated credit toward future bills. After cancellation, paid access continues through the end of the period already paid, unless the payment provider or applicable law requires otherwise.',
  },
] as const

export default function HelpPage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <article className="help-doc">
        <h1>Help</h1>
        <p className="help-lead">
          This page explains how Dream Realm works today, in plain language. Choose a heading below
          to jump to that part, or open and close a section as you go.
        </p>

        <nav className="help-toc" aria-label="Help contents">
          <h2>On this page</h2>
          <ol>
            {TOC.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <details className="help-section" id="gentle-note" open>
          <summary>A gentle note about Dream Mappings</summary>
          <div className="help-section-body">
            <p>
              A Dream Mapping offers possible symbolic meanings for personal study. The wording
              stays tentative, with words such as “possibly” and “maybe.” A mapping is not advice,
              counseling, or a final word on a dream.
            </p>
            <p>
              Please take a mapping to the Lord in prayer, and to biblical and spiritual counsel
              from a pastor or trusted believer. Scripture says, “Prove all things; hold fast that
              which is good” (1 Thessalonians 5:21). It also says, “If any of you lack wisdom, let
              him ask of God” (James 1:5).
            </p>
            <p>
              Dream Realm uses the King James Version (KJV) for Scripture. The site is for adults
              18 and older.
            </p>
          </div>
        </details>

        <details className="help-section" id="account" open>
          <summary>Creating an account</summary>
          <div className="help-section-body">
            <p>
              An account is for adults 18 and older. Sign-in uses an email address and a password.
              There is no Google, Apple, or other social login.
            </p>
            <h3>Create an account</h3>
            <ol>
              <li>
                Open <Link href="/sign-up">Sign Up</Link>.
              </li>
              <li>Enter a name if you wish. The name is optional.</li>
              <li>Enter your email address.</li>
              <li>Choose a password of at least 8 characters.</li>
              <li>
                If you wish, check the box for occasional offers and updates. That choice can be
                changed later on the <Link href="/account">Account</Link> page.
              </li>
              <li>Choose Create Account. You will then be taken to the plans page.</li>
            </ol>
            <p>
              By signing up you agree to the <Link href="/terms">Terms of Service</Link> and{' '}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
            <h3>Sign in</h3>
            <ol>
              <li>
                Open <Link href="/sign-in">Sign In</Link>.
              </li>
              <li>Enter the email and password for the account.</li>
              <li>Choose Sign In.</li>
            </ol>
            <h3>Forgot password</h3>
            <ol>
              <li>
                On the <Link href="/sign-in">Sign In</Link> page, choose Forgot password.
              </li>
              <li>
                Enter the account email on the <Link href="/forgot-password">Forgot Password</Link>{' '}
                page, then choose Send Reset Link.
              </li>
              <li>
                If an account exists, a reset link is sent. The link expires after 1 hour and can
                be used once.
              </li>
              <li>Choose a new password of at least 8 characters, then sign in again.</li>
            </ol>
          </div>
        </details>

        <details className="help-section" id="new-mapping" open>
          <summary>Starting a new Dream Mapping</summary>
          <div className="help-section-body">
            <p>
              A Dream Mapping begins with the dream itself. The form is the same kind of page for
              a free mapping, a Seeker mapping, a Disciple mapping, and the $20 one-time report.
            </p>
            <ol>
              <li>
                From the member menu, choose New Mapping, or choose New Dream Mapping on the{' '}
                <Link href="/dashboard">Dashboard</Link> or{' '}
                <Link href="/dream-mapping">Dream Mapping</Link> page. A free mapping starts from{' '}
                <Link href="/page2">Plans</Link> or <Link href="/free">the free mapping page</Link>.
                The one-time report starts from <Link href="/page2">Plans</Link>.
              </li>
              <li>
                Check <strong>Date of dream</strong>. It starts as today. It can be set to an
                earlier day, including a dream from the past. It cannot be a future date, and it
                cannot be earlier than 1900.
              </li>
              <li>
                Type the dream in <strong>Your Dream</strong>. The dream can be up to 4,000
                characters.
              </li>
              <li>
                Where the browser supports speech recognition, a microphone button can open a
                capture screen. The spoken words can be placed in the dream field and edited
                before submitting. If speech recognition is unavailable, or the microphone is
                blocked, the form still accepts typed text.
              </li>
              <li>
                Look over the disclaimer on the form, then submit. A mapping can take a minute. The
                page shows a short progress note while it works.
              </li>
            </ol>
            <p>
              Seeker and Disciple mappings are saved to the account and open on the Dream Mapping
              page. A free mapping and a one-time mapping appear in the browser for that session
              and are not saved to an account.
            </p>
            <p>
              Current default limits are 3 free mappings per day, 30 Seeker mappings per month, 60
              Disciple mappings per month, and 1 mapping for each $20 one-time purchase. If a
              limit is reached, the form shows the reason.
            </p>
          </div>
        </details>

        <details className="help-section" id="what-mapping-includes" open>
          <summary>What a Dream Mapping includes</summary>
          <div className="help-section-body">
            <p>
              What appears depends on the plan. Every mapping is offered as a possibility, with
              tentative wording.
            </p>
            <h3>Free</h3>
            <p>
              A free Dream Mapping gives a short overview and key symbols. The first symbol is
              shown in full. Further symbols are held back, with a note to view plans for a
              complete review. A free mapping is not saved. Copy it if you wish to keep it.
            </p>
            <h3>Seeker</h3>
            <p>A Seeker Dream Mapping includes:</p>
            <ul>
              <li>The dream text, with some words highlighted</li>
              <li>Symbols, with a possible meaning and short possibilities</li>
              <li>
                Hebrew or Greek words and Strong’s numbers, when a matching word can be verified
              </li>
              <li>Similar dreams in Scripture, with KJV wording</li>
              <li>A prayer to reflect on</li>
              <li>A story of the dream, marked as suggestions only</li>
              <li>A private note for “What came of this dream?”</li>
            </ul>
            <h3>Disciple, and the $20 one-time report</h3>
            <p>A Disciple Dream Mapping includes the Seeker pieces, and also:</p>
            <ul>
              <li>A Scripture anchor, with KJV wording</li>
              <li>KJV Scripture with each symbol, where verses are shown</li>
              <li>A Scripture references list</li>
              <li>Related passages, when they are present</li>
              <li>Fuller Hebrew and Greek word studies, when a matching word can be verified</li>
            </ul>
            <p>
              The one-time report is Disciple-level for a single dream. It is not saved to an
              account. The page offers Email my mapping and Download PDF so the mapping can be
              kept.
            </p>
            <p>
              Hebrew and Greek lines appear only when a matching word can be verified. Scripture
              quotations are from the King James Version.
            </p>
          </div>
        </details>

        <details className="help-section" id="journal-and-mappings" open>
          <summary>Journal and the Dream Mappings list</summary>
          <div className="help-section-body">
            <p>
              Seeker and Disciple members have two separate places for looking back:{' '}
              <Link href="/dream-mapping">Dream Mapping</Link> and{' '}
              <Link href="/journal">Journal</Link>.
            </p>
            <h3>Dream Mapping</h3>
            <p>
              The Dream Mapping page lists saved mappings, newest dream date first. Each entry
              shows the dream date, the title, whether it was a Seeker or Disciple mapping, and a
              short preview of the dream. View mapping opens the full Dream Mapping. The dream
              date on a saved mapping can be changed from this list.
            </p>
            <p>
              The same page has two tabs: All Mappings, and Your Patterns.
            </p>
            <h3>Journal</h3>
            <p>
              The Journal is a private place for personal reflections and feelings about dreams.
              An entry can have an optional title, an optional mood or tag, an entry date, and the
              reflection itself. Entries can be opened, edited, and deleted. A microphone is
              available where the browser supports speech recognition.
            </p>
            <p>
              On a saved mapping, “What came of this dream?” can also be saved to the Journal.
              When a journal entry is linked to a mapping, Open this mapping appears on that
              entry.
            </p>
          </div>
        </details>

        <details className="help-section" id="scripture-index" open>
          <summary>Scripture Index and verse counts</summary>
          <div className="help-section-body">
            <p>
              <Link href="/scripture">Scripture Index</Link> gathers Scripture references from
              saved mappings and from journal entries. Each verse shows the KJV wording when it
              is known, and a count of how many times that verse has appeared.
            </p>
            <p>
              If a verse has appeared once, the page says it has appeared once in the journal or
              mappings. If it has appeared more than once, the page shows that number. Under each
              verse, links open the mapping or journal entry where it appeared, with the date.
            </p>
            <p>
              Verses are listed with the ones that appear most often first. If nothing has been
              saved yet, the page says that no scripture references are saved yet.
            </p>
          </div>
        </details>

        <details className="help-section" id="your-patterns" open>
          <summary>Your Patterns</summary>
          <div className="help-section-body">
            <p>
              Your Patterns is a Disciple tab on the <Link href="/dream-mapping">Dream Mapping</Link>{' '}
              page. Seeker members who open the tab see that it is available on Disciple.
            </p>
            <p>
              The tab groups symbols that share the same meaning into one entry. It shows how
              many mappings are saved, how many symbols were seen more than once, how many
              distinct symbols remain after grouping, and the dream dates covered. No new mapping
              is created when this tab is opened.
            </p>
            <h3>Scripture-linked symbols</h3>
            <p>
              Symbols that appear in the King James Version are shown first, with a verified KJV
              verse. Symbols seen more than once appear as larger cards, with the count, first
              seen, last seen, and a short note of whether the symbol is appearing more often,
              less often, or about the same. Symbols seen once appear as smaller labels with the
              same verse link.
            </p>
            <p>
              Choose a symbol to open the mappings where it appears. Choose the verse to see the
              KJV text.
            </p>
            <h3>No biblical link</h3>
            <p>
              Symbols with no verified King James match appear below, in a section titled{' '}
              <strong>No biblical link</strong>. Those symbols still keep their counts, and
              choosing one opens the dreams where it appears.
            </p>
            <p>
              The tab also lists verses that appear across mappings, and a month-by-month look at
              saved mappings and the symbols that appeared.
            </p>
          </div>
        </details>

        <details className="help-section" id="search" open>
          <summary>Search</summary>
          <div className="help-section-body">
            <h3>Search Dream Mapping</h3>
            <p>
              On the <Link href="/dream-mapping">Dream Mapping</Link> page, Search Dream Mapping
              looks through titles, dream text, dates, and symbols. A date can be typed as
              January 15, 2026-01-15, or a month such as January. Matching mappings show a short
              note of what matched, such as title, dream text, date, or symbol.
            </p>
            <h3>Search Journal</h3>
            <p>
              On the <Link href="/journal">Journal</Link> page, Search Journal looks through
              titles, moods, reflections, and entry dates.
            </p>
          </div>
        </details>

        <details className="help-section" id="verse-of-the-day" open>
          <summary>Verse of the day</summary>
          <div className="help-section-body">
            <p>
              The <Link href="/dashboard">Dashboard</Link> includes a Verse of the Day card. It
              shows a KJV verse and its reference for the current day. The Dashboard also shows
              counts for saved mappings, journal entries, recurring symbols, Scripture
              references, and Hebrew and Greek words, plus a short list of recent dreams.
            </p>
          </div>
        </details>

        <details className="help-section" id="sharing" open>
          <summary>Shared Dreams and private sharing</summary>
          <div className="help-section-body">
            <h3>Shared Dreams</h3>
            <p>
              <Link href="/shared-dreams">Shared Dreams</Link> is a public page of dreams that
              members have offered and that have been approved for display. Shared dreams are
              personal experiences. They are not predictions, and they are not advice.
            </p>
            <p>Seeker and Disciple members 18 and older can offer a saved dream in two ways:</p>
            <ol>
              <li>
                On the <Link href="/shared-dreams">Shared Dreams</Link> page, choose a saved
                dream, choose a display name, give consent, and submit for review.
              </li>
              <li>
                On a saved mapping, after “What came of this dream?” is saved, Share this story
                includes a public panel. Share publicly shows what would appear, including the
                dream, a short part of the mapping, and what actually happened.
              </li>
            </ol>
            <p>
              The display name can be a first name, initials, or Anonymous. First name and
              initials need a name on the Account page. Consent is required. The shared dream
              stays pending until it is reviewed. It can be withdrawn from the mapping page,
              which removes it from public view. The public page does not show an email address.
            </p>
            <h3>Private sharing</h3>
            <p>
              Disciple members can create a private share link for one saved mapping. Share
              privately on the mapping copies the link. After “What came of this dream?” is
              saved, Share this story can also open the member’s own email app with that private
              link, or copy the link.
            </p>
            <p>
              Anyone who has the link can view that mapping, and the follow-up note when one is
              present, until the link is revoked. Revoke share link is on the mapping page. A
              revoked link no longer opens the mapping. Seeker mappings show that private sharing
              is available on Disciple.
            </p>
          </div>
        </details>

        <details className="help-section" id="export" open>
          <summary>PDF export and Export My Data</summary>
          <div className="help-section-body">
            <h3>Download PDF</h3>
            <p>
              On a saved Disciple mapping, Download PDF opens the browser print dialog with a
              print layout. From that dialog, the mapping can be printed or saved as a PDF,
              depending on the browser. Seeker mappings show that printing is available on
              Disciple.
            </p>
            <p>
              A $20 one-time Dream Mapping includes Download PDF, which saves a PDF file. It also
              includes Email my mapping, if email is set up. That mapping is not saved on the
              site.
            </p>
            <h3>Export My Data</h3>
            <p>
              On the <Link href="/account">Account</Link> page, Export My Data downloads a Word
              file of the account email, name, saved dreams, and journal entries. Download JSON
              instead saves the same kinds of records as a JSON file. The export does not include
              Dream Image files.
            </p>
          </div>
        </details>

        <details className="help-section" id="dream-images" open>
          <summary>Dream Images</summary>
          <div className="help-section-body">
            <p>
              Dream Images are currently coming soon for Disciple members. A saved Disciple
              mapping shows a disabled button labeled Create Dream Image — Coming soon, with the
              note that Dream Images are coming soon for Disciple members. No image is created
              while that notice is showing.
            </p>
          </div>
        </details>

        <details className="help-section" id="plans" open>
          <summary>Plans</summary>
          <div className="help-section-body">
            <p>
              Plans are listed on the <Link href="/page2">Plans</Link> page. Before a plan or the
              one-time report can be chosen, the disclaimer box on that page needs to be checked.
              Yearly billing is shown as 2 months free.
            </p>
            <div className="help-plan-grid">
              <section className="help-plan">
                <h3>Free</h3>
                <p>No charge. A short symbol mapping. Not saved. No account is required.</p>
              </section>
              <section className="help-plan">
                <h3>Seeker</h3>
                <p>$16 per month, or $160 per year (2 months free).</p>
                <p>
                  Saved mappings, Strong’s numbers, similar Scripture passages, a prayer, the
                  Journal, Scripture Index, search, and a private follow-up note. Shared Dreams
                  can be offered after review.
                </p>
              </section>
              <section className="help-plan">
                <h3>Disciple</h3>
                <p>$29 per month, or $290 per year (2 months free).</p>
                <p>
                  Everything in Seeker, plus fuller Hebrew and Greek notes, KJV verses with
                  symbols, Your Patterns, private share links, and Download PDF. Dream Images are
                  coming soon.
                </p>
              </section>
              <section className="help-plan">
                <h3>One-time report</h3>
                <p>$20 for one Disciple-level Dream Mapping. Not saved to an account.</p>
                <p>
                  Includes similar Scripture passages, a prayer, Email my mapping, and a PDF
                  file. No account is required.
                </p>
              </section>
            </div>
            <h3>Changing a plan</h3>
            <p>
              Manage Subscription on the <Link href="/account">Account</Link> page opens the
              billing portal. Payment details can be updated, a subscription can be canceled, and
              Seeker and Disciple can be switched, including monthly and yearly billing.
            </p>
            <p>
              Upgrades and downgrades take effect immediately. Moving to a lower plan gives a
              prorated credit toward future bills. After cancellation, paid access continues
              through the end of the period already paid, unless the payment provider or
              applicable law requires otherwise.
            </p>
          </div>
        </details>

        <details className="help-section" id="account-settings" open>
          <summary>Account settings, sign out, and delete account</summary>
          <div className="help-section-body">
            <p>
              The <Link href="/account">Account</Link> page is available after sign-in. It shows:
            </p>
            <ul>
              <li>The current plan, and Manage Subscription for billing</li>
              <li>The email address, and Edit Profile for the name</li>
              <li>A checkbox for occasional offers and updates</li>
              <li>Change Password, which asks for the current password and a new password of at least 8 characters</li>
              <li>Export My Data, and Download JSON instead</li>
              <li>Sign Out</li>
              <li>Delete Account</li>
            </ul>
            <p>
              Sign Out is also in the member menu. After sign-out, the site returns to the home
              page.
            </p>
            <p>
              Delete Account asks for confirmation, then removes the account and its saved
              dreams, journal entries, and Dream Images. Copies may remain for a time in backups,
              as the <Link href="/privacy">Privacy Policy</Link> describes. Deleting an account
              does not by itself cancel a subscription. Cancel billing in Manage Subscription.
            </p>
            <p>
              Journal entries can be deleted from the Journal. Saved Dream Mappings have no
              separate delete control.
            </p>
          </div>
        </details>

        <details className="help-section" id="mobile-menu" open>
          <summary>The Menu button on a phone</summary>
          <div className="help-section-body">
            <p>
              On a phone or a narrow screen, member pages show a Menu button at the top, beside
              the Dream Realm name. Choose Menu to open the member menu.
            </p>
            <p>The menu includes:</p>
            <ul>
              <li>Home, About, Plans, Dashboard, Journal, Dream Mapping, Scripture Index, Account, and Help</li>
              <li>New Mapping, under Dream Mapping, when the plan includes saved mappings</li>
              <li>Sign Out</li>
              <li>Links to About, Shared Dreams, Help, FAQ, Privacy Policy, and Terms of Service</li>
            </ul>
            <p>
              Choose a page to go there. The menu closes after a page is chosen. Menu can be
              chosen again to close it, and Escape also closes it.
            </p>
          </div>
        </details>

        <section className="help-faq" id="faq" aria-labelledby="help-faq-heading">
          <h2 id="help-faq-heading">Common questions</h2>
          <p className="help-faq-note">
            These short answers repeat a few points from the sections above. The{' '}
            <Link href="/about#faq">FAQ on the About page</Link> has further questions about
            faith, privacy, and billing.
          </p>
          {FAQ.map((item) => (
            <details className="faq-item" key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </section>
      </article>
      <OwnerFooter />
    </div>
  )
}
