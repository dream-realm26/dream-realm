import type { Metadata } from 'next'
import Link from 'next/link'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'

export const metadata: Metadata = {
  title: 'Help — Dream Realm',
  description:
    'How to navigate Dream Realm: the member menu, each area of the site, and how Dream Mappings, the Journal, Scripture Index, and Your Patterns connect.',
}

const JUMP = [
  { href: '#finding-your-way', label: 'Finding your way around' },
  { href: '#dashboard', label: 'Dashboard' },
  { href: '#new-mapping', label: 'New Dream Mapping' },
  { href: '#dream-mappings', label: 'Dream Mappings' },
  { href: '#journal', label: 'Journal' },
  { href: '#scripture-index', label: 'Scripture Index' },
  { href: '#your-patterns', label: 'Your Patterns' },
  { href: '#shared-dreams', label: 'Shared Dreams' },
  { href: '#plans', label: 'Plans' },
  { href: '#account', label: 'Account' },
  { href: '#about', label: 'About' },
  { href: '#help-area', label: 'Help' },
  { href: '#how-things-connect', label: 'How things connect' },
  { href: '#symbol-labels', label: 'Symbol labels' },
  { href: '#faq', label: 'Common questions' },
] as const

const FAQ = [
  {
    question: 'How do I open the Journal on a phone?',
    answer:
      'On a member page, choose Menu, then Journal. The same Menu button opens Dashboard, Dream Mapping, Scripture Index, Shared Dreams, Account, and Help.',
  },
  {
    question: 'Where is Your Patterns?',
    answer:
      'Your Patterns is a tab on the Dream Mapping page, not a separate menu item. Open Menu, choose Dream Mapping, then choose Your Patterns. It is a Disciple feature.',
  },
  {
    question: 'How does a Dream Mapping get into the Journal?',
    answer:
      'On a saved mapping, write “What came of this dream?” and choose Save to my Journal. That copies the note into a Journal entry, uses the mapping title and dream date, and links the entry back to the mapping. A new Journal entry written on the Journal page is not linked unless it was saved from a mapping.',
  },
  {
    question: 'Does Scripture Index include verses from the Journal?',
    answer:
      'Yes. Scripture Index counts a verse when it appears in a saved Dream Mapping, and also when a Scripture reference is written in a Journal entry’s title or text. Each listing links back to that mapping or Journal entry.',
  },
  {
    question: 'Does one search look through both the Journal and Dream Mappings?',
    answer:
      'No. Search Dream Mapping looks through saved mappings. Search Journal looks through Journal entries. Scripture Index is the place that gathers verses from both.',
  },
  {
    question: 'How does a Dream Mapping become a Shared Dream?',
    answer:
      'A Seeker or Disciple member can offer a saved mapping from the Shared Dreams page, or from the mapping after “What came of this dream?” is saved. The dream stays private until it is reviewed and approved. It can be withdrawn from the mapping page.',
  },
  {
    question: 'What does No biblical reference mean?',
    answer:
      'It means that symbol was not found in the King James Version, so the site does not show a verse for it. The symbol still appears in Your Patterns as a small pill with its count, so a personal pattern can still be seen.',
  },
  {
    question: 'Why does a member page send me to Plans or Sign In?',
    answer:
      'Dashboard, Dream Mapping, Journal, and Scripture Index need a signed-in Seeker or Disciple account. Account needs sign-in. Plans, About, Shared Dreams, Help, and a free Dream Mapping can be opened without a paid plan.',
  },
] as const

function AreaSection({
  id,
  title,
  purpose,
  howToGetThere,
  planNote,
  goHref,
  goLabel,
  children,
}: {
  id: string
  title: string
  purpose: string
  howToGetThere: string
  planNote?: string
  goHref: string
  goLabel: string
  children: React.ReactNode
}) {
  return (
    <section className="help-area" id={id} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{title}</h2>
      <p>{purpose}</p>
      <p>
        <strong>How to get there:</strong> {howToGetThere}
      </p>
      {planNote ? <p className="help-plan-note">{planNote}</p> : null}
      <h3>What you can do</h3>
      {children}
      <p className="help-go-wrap">
        <Link href={goHref} className="gold-btn help-go">
          {goLabel}
        </Link>
      </p>
    </section>
  )
}

export default function HelpPage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <article className="help-doc">
        <h1>How to navigate the website</h1>
        <p className="help-lead">
          This guide shows where each part of Dream Realm lives, and how those parts connect.
          Choose a heading below to jump to that area.
        </p>

        <aside className="help-note" id="gentle-note">
          <h2>A gentle note about Dream Mappings</h2>
          <p>
            A Dream Mapping offers possible symbolic meanings for personal study. The wording
            stays tentative, with words such as “possibly” and “maybe.” A mapping is not advice,
            counseling, or a final word on a dream.
          </p>
          <p>
            Please take a mapping to the Lord in prayer, and to biblical and spiritual counsel
            from a pastor or trusted believer. Scripture says, “Prove all things; hold fast that
            which is good” (1 Thessalonians 5:21). Dream Realm uses the King James Version.
          </p>
        </aside>

        <nav className="help-toc" aria-label="Help contents">
          <h2>On this page</h2>
          <ol>
            {JUMP.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <section className="help-area" id="finding-your-way" aria-labelledby="finding-your-way-heading">
          <h2 id="finding-your-way-heading">Finding your way around</h2>
          <p>
            Every page uses the same top bar on a wide screen. Member pages also use a side
            menu on a wide screen, and a Menu button on a phone.
          </p>
          <h3>Desktop member sidebar</h3>
          <p>
            After sign-in, member pages such as Dashboard, Journal, Dream Mapping, Scripture
            Index, and Account show a menu on the left. It starts with New Mapping for Seeker
            and Disciple members. Under YOUR DREAMS it lists Dashboard, Dream Mapping, Journal,
            Scripture Index, and Shared Dreams. Account and Sign Out sit at the bottom of that menu. Home,
            Plans, About, and Help are in the top bar.
          </p>
          <h3>Phone Menu button</h3>
          <p>
            On a phone or a narrow screen, the same member menu is hidden until Menu is chosen.
            Menu sits at the top, beside the Dream Realm name. Choose a page to go there. The
            menu closes after a page is chosen. Menu can be chosen again to close it, and Escape
            also closes it.
          </p>
          <h3>Top header</h3>
          <p>
            The top bar shows the Dream Realm name on the left. On the right it shows Home,
            Plans, About, and Help. If you are signed in, it also shows Account. If you are not
            signed in, it shows Sign In and Sign Up. The Dream Realm name opens Home.
          </p>
          <h3>Footer</h3>
          <p>
            The footer includes FAQ, Privacy Policy, and Terms of Service, then
            Job 33:14.
          </p>
        </section>

        <AreaSection
          id="dashboard"
          title="Dashboard"
          purpose="Dashboard is a quick view of the signed-in account."
          howToGetThere="Menu > Dashboard, or Dashboard in the top header after sign-in."
          planNote="Needs a Seeker or Disciple plan. If the account has no paid plan, the site opens Plans."
          goHref="/dashboard"
          goLabel="Go to Dashboard"
        >
          <ul>
            <li>See counts for saved Dream Mappings, Journal entries, recurring symbols, and Scripture references.</li>
            <li>See the Verse of the Day, and open a recent mapping.</li>
            <li>Start a new Dream Mapping.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="new-mapping"
          title="New Dream Mapping"
          purpose="This is where a dream is entered and a Dream Mapping is made."
          howToGetThere="Menu > Dream Mapping > New Mapping, or New Dream Mapping on Dashboard. A free mapping starts from Plans."
          planNote="A free mapping needs no account and is not saved. Saved mappings need Seeker or Disciple."
          goHref="/dream-mapping"
          goLabel="Go to Dream Mapping"
        >
          <ul>
            <li>Set Date of dream. It starts as today, can be an earlier day, and cannot be in the future.</li>
            <li>Type the dream, or speak it where the browser supports the microphone.</li>
            <li>Submit, then wait while the mapping is made. A saved mapping opens from Dream Mapping.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="dream-mappings"
          title="Dream Mappings"
          purpose="Dream Mapping is the list of saved Dream Mappings."
          howToGetThere="Menu > Dream Mapping."
          planNote="Needs a Seeker or Disciple plan."
          goHref="/dream-mapping"
          goLabel="Go to Dream Mappings"
        >
          <ul>
            <li>Open a saved mapping, change its dream date, or search titles, dream text, dates, and symbols.</li>
            <li>On a mapping, Seeker and Disciple members can save “What came of this dream?”</li>
            <li>A Seeker mapping shows the Dream Image block. Dream Images are a separate one-time add-on, not included in the Seeker subscription. Packs: 5 for $4, 12 for $8, 30 for $15. Seeker images are saved with your dreams. See Dream Image pricing on the Dream Images page.</li>
            <li>Disciple mappings also offer private sharing and Download PDF. Dream Images (coming soon): a separate one-time add-on, not part of the Seeker or Disciple monthly or yearly subscription. Credit packs: 5 for $4, 12 for $8, 30 for $15. One credit makes one image. Credits do not expire, and packs never renew automatically. Seeker and Disciple images are saved with your dreams. Free and one-time images are emailed to you and not stored.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="journal"
          title="Journal"
          purpose="Journal is a private place for personal reflections about dreams."
          howToGetThere="Menu > Journal."
          planNote="Needs a Seeker or Disciple plan."
          goHref="/journal"
          goLabel="Go to Journal"
        >
          <ul>
            <li>Write, edit, date, search, and delete a Journal entry.</li>
            <li>Open the linked mapping when an entry was saved from a Dream Mapping.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="scripture-index"
          title="Scripture Index"
          purpose="Scripture Index gathers verses that appear in saved mappings and Journal entries."
          howToGetThere="Menu > Scripture Index."
          planNote="Needs a Seeker or Disciple plan."
          goHref="/scripture"
          goLabel="Go to Scripture Index"
        >
          <ul>
            <li>See each verse, its KJV wording when known, and how many times it has appeared.</li>
            <li>Follow a link back to the mapping or Journal entry where the verse appeared.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="your-patterns"
          title="Your Patterns"
          purpose="Your Patterns shows symbols that appear across saved Dream Mappings."
          howToGetThere="Menu > Dream Mapping, then the Your Patterns tab."
          planNote="Needs the Disciple plan. Seeker members who open the tab see that it is available on Disciple."
          goHref="/dream-mapping"
          goLabel="Go to Dream Mapping"
        >
          <ul>
            <li>See symbols with a biblical reference first, as cards with a KJV verse, most frequent first.</li>
            <li>See other symbols under No biblical reference, as small pills with their counts.</li>
            <li>Choose a symbol to open the mappings where it appears.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="shared-dreams"
          title="Shared Dreams"
          purpose="Shared Dreams is the public page of member dreams that have been approved for display."
          howToGetThere="Shared Dreams under YOUR DREAMS in the member menu."
          planNote="Anyone can view approved shared dreams. Offering a saved dream needs Seeker or Disciple, and is for members 18 and older."
          goHref="/shared-dreams"
          goLabel="Go to Shared Dreams"
        >
          <ul>
            <li>View approved shared dreams. They are personal experiences, not predictions and not advice.</li>
            <li>Offer a saved dream, choose a display name, and give consent. Nothing appears until it is reviewed.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="plans"
          title="Plans"
          purpose="Plans is where Free, Seeker, Disciple, and the $20 one-time report are chosen."
          howToGetThere="Menu > Plans, or Enter Your Dream Realm on the home page."
          goHref="/page2"
          goLabel="Go to Plans"
        >
          <ul>
            <li>Start a free mapping, or choose Seeker, Disciple, or the one-time report.</li>
            <li>Yearly billing is shown as 2 months free. Seeker is $16 a month or $160 a year. Disciple is $29 a month or $290 a year.</li>
            <li>Dream Images (coming soon): a separate one-time add-on, not part of the Seeker or Disciple monthly or yearly subscription. Credit packs: 5 for $4, 12 for $8, 30 for $15. One credit makes one image. Credits do not expire, and packs never renew automatically. Seeker and Disciple images are saved with your dreams. Free and one-time images are emailed to you and not stored.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="account"
          title="Account"
          purpose="Account holds the signed-in member’s plan, profile, and account actions."
          howToGetThere="Menu > Account, or Account in the top header after sign-in."
          planNote="Needs sign-in. A paid plan is not required to open Account."
          goHref="/account"
          goLabel="Go to Account"
        >
          <ul>
            <li>See the current plan, open Manage Subscription, edit the name, and change the password.</li>
            <li>Export My Data as a Word file, or download JSON instead.</li>
            <li>Sign out, or delete the account.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="about"
          title="About"
          purpose="About tells why Dream Realm exists, and includes Sources and the FAQ."
          howToGetThere="Menu > About, About in the top header, or About in the footer."
          goHref="/about"
          goLabel="Go to About"
        >
          <ul>
            <li>See how the site approaches dreams, Scripture, and humble study.</li>
            <li>Open Sources, or the FAQ for faith, privacy, and billing questions.</li>
          </ul>
        </AreaSection>

        <AreaSection
          id="help-area"
          title="Help"
          purpose="Help is this guide to finding each area and seeing how the parts connect."
          howToGetThere="Menu > Help, Help in the footer, or Help in the lower links of the member menu."
          goHref="/help"
          goLabel="Go to Help"
        >
          <ul>
            <li>Use the list at the top to jump to an area.</li>
            <li>Use How things connect to see how a mapping, the Journal, Scripture Index, and Your Patterns fit together.</li>
          </ul>
        </AreaSection>

        <section className="help-area" id="how-things-connect" aria-labelledby="how-things-connect-heading">
          <h2 id="how-things-connect-heading">How things connect</h2>
          <p>
            A saved Dream Mapping can lead into the Journal, Scripture Index, Your Patterns, and
            Shared Dreams. The flow below is the usual path.
          </p>
          <ol className="help-flow" aria-label="How a dream moves through the site">
            <li>Dream</li>
            <li>Dream Mapping</li>
            <li>Journal reflection</li>
            <li>Scripture Index and Your Patterns</li>
          </ol>
          <p className="help-flow-branch">
            A saved mapping can also be offered as a Shared Dream. It stays private until it is
            reviewed.
          </p>

          <h3>Dream Mapping and Journal</h3>
          <p>
            Dream Mapping holds the saved mapping. Journal holds personal reflections. They meet
            when “What came of this dream?” is saved to the Journal. That note is copied into a
            Journal entry. The entry title uses the mapping title and dream date, the entry date
            is the dream date, and the entry stays linked to that mapping. Open this mapping on
            the Journal entry returns to the mapping.
          </p>
          <p>
            Saving the note to the Journal again updates that same linked entry. Editing the
            Journal entry keeps the link. A Journal entry written from the Journal page is not
            linked to a mapping. The mapping text itself is not copied into the Journal. Only the
            follow-up note is carried over.
          </p>
          <p>
            If a Journal title or reflection includes a Scripture reference, Scripture Index can
            pick that verse up. Your Patterns does not use Journal text. It is built from saved
            Dream Mappings.
          </p>

          <h3>Scripture Index</h3>
          <p>
            Scripture Index looks across saved Dream Mappings and Journal entries. From a
            mapping, it gathers the Scripture anchor, verses shown with symbols, related
            passages, and similar dreams in Scripture. From the Journal, it gathers Scripture
            references written in the entry title or text.
          </p>
          <p>
            A verse is counted once for each mapping or Journal entry where it appears. The page
            shows that count, and each listing links back to the mapping or Journal entry.
            Verses that appear more often are listed first.
          </p>

          <h3>Your Patterns</h3>
          <p>
            Your Patterns is built from the symbols in saved Dream Mappings. Symbols with the
            same meaning are grouped into one entry. The tab shows how often each symbol
            appears, when it was first and last seen, and the mappings where it appears. No new
            mapping is made when the tab is opened.
          </p>

          <h3>Search</h3>
          <p>
            Search does not use one box for the whole site. Search Dream Mapping looks through
            saved mapping titles, dream text, dates, and symbols. Search Journal looks through
            Journal titles, moods, reflections, and entry dates. Scripture Index is the place
            that brings verses from both mappings and Journal entries together.
          </p>

          <h3>From a mapping to a Shared Dream</h3>
          <p>
            A Seeker or Disciple member can offer a saved dream in two ways. On Shared Dreams,
            choose a saved dream, write what happened, choose how closely the Dream Mapping matched, choose a display name, give consent, and submit for review. On
            the mapping, after “What came of this dream?” is saved, Share this story includes
            Share publicly.
          </p>
          <p>
            The shared dream stays pending until it is reviewed. If it is approved, it appears
            on Shared Dreams with the chosen display name. It can be withdrawn from the mapping
            page, which removes it from public view. Disciple members can also create a private
            share link for one mapping. That private link is separate from Shared Dreams.
          </p>
        </section>

        <section className="help-area" id="symbol-labels" aria-labelledby="symbol-labels-heading">
          <h2 id="symbol-labels-heading">What the symbol labels mean</h2>
          <p>
            On Your Patterns, symbols are shown in two groups. The labels describe whether a
            matching word or image was found in the King James Version.
          </p>
          <h3>Symbols with a biblical reference</h3>
          <p>
            A symbol with a biblical reference appears in the KJV Bible. Each such symbol is a
            card, whether it appeared once or more than once. The card shows the symbol name, a
            verse where that image appears, and how many dreams include it. The cards are listed
            most frequent first. Choose the verse to see the KJV text. Choose See all verses to
            open the full list of KJV verses that contain that symbol. Choose the symbol to open
            the mappings where it appears.
          </p>
          <h3>No biblical reference</h3>
          <p>
            A No biblical reference symbol was not found in Scripture. A laptop or a smartphone is
            one kind of example: those words are not in the King James Version, so the site does
            not show a verse for them. That does not mean the dream is unimportant. It means
            there is no definite biblical reference for that symbol. The symbol still appears as
            a small pill with its count and still opens the dreams where it appears, so a
            personal pattern can still be noticed and taken to prayer.
          </p>
        </section>

        <section className="help-faq" id="faq" aria-labelledby="help-faq-heading">
          <h2 id="help-faq-heading">Common questions</h2>
          <p className="help-faq-note">
            These short answers are about finding a page, and about how the parts connect. The{' '}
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
