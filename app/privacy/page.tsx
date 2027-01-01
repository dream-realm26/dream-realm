import type { Metadata } from 'next'
import { LegalPage, LegalPlaceholder } from '@/components/owner/LegalPage'

export const metadata: Metadata = {
  title: 'Privacy Policy — Dream Realm',
  description: 'How Dream Realm collects, uses, stores, and shares personal information.',
  openGraph: {
    title: 'Privacy Policy — Dream Realm',
    description: 'How Dream Realm collects, uses, stores, and shares personal information.',
  },
  twitter: {
    title: 'Privacy Policy — Dream Realm',
    description: 'How Dream Realm collects, uses, stores, and shares personal information.',
  },
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This Privacy Policy explains how <LegalPlaceholder>[COMPANY NAME]</LegalPlaceholder> (“we,”
        “us,” or “our”) collects, uses, stores, and shares information when you visit
        www.dream-realm.com or use Dream Realm, an AI-powered biblical dream mapping
        platform (the “Service”).
      </p>
      <p>
        Please also read our Terms of Service. If you have questions about this policy, contact us
        at <LegalPlaceholder>[CONTACT EMAIL]</LegalPlaceholder> or{' '}
        <LegalPlaceholder>[MAILING ADDRESS]</LegalPlaceholder>.
      </p>

      <h2>1. Who this policy covers</h2>
      <p>
        This policy applies to visitors who browse the site, people who request a free or one-time
        mapping without an account, and people who create an account. The Service is operated from{' '}
        <LegalPlaceholder>[STATE]</LegalPlaceholder>, <LegalPlaceholder>[COUNTRY]</LegalPlaceholder>.
      </p>

      <h2>2. Information we collect</h2>
      <h3>Account information</h3>
      <p>If you create an account, we collect:</p>
      <ul>
        <li>Your email address</li>
        <li>Your name, if you choose to provide one</li>
        <li>A hashed version of your password (we do not store the password itself)</li>
        <li>Your current plan (none, Seeker, or Disciple)</li>
        <li>Stripe customer and subscription identifiers, if you subscribe</li>
        <li>The date the account was created</li>
        <li>Password-reset tokens, stored only as hashes, and the time a password was last reset</li>
      </ul>
      <p>
        Sign-in uses email and password only. We do not offer Google, Apple, or other social login.
      </p>
      <p>
        Marketing emails are opt-in. We send offers, upgrade discounts, and updates only if you
        choose that option. You can stop them at any time with the unsubscribe link in those emails
        or in Account settings.
      </p>

      <h3>Dream text and mappings</h3>
      <p>
        When you submit a dream, we receive the text you type (up to 4,000 characters). We send that
        text to our AI provider so a mapping can be generated. What we keep afterward depends on the
        type of mapping:
      </p>
      <ul>
        <li>
          <strong>Free mapping:</strong> no account is required. The dream text and result are not
          saved to our database. The result is held in your browser’s session storage so the result
          page can display it, and it is gone when that browser session ends.
        </li>
        <li>
          <strong>Seeker or Disciple mapping:</strong> we save the dream text, the generated title,
          the mapping, the plan tier, and the date to your account.
        </li>
        <li>
          <strong>One-time $20 Disciple report:</strong> the report is not saved to an account. The
          result is held in session storage in your browser. We store a Stripe Checkout session
          identifier so we can confirm payment and mark the one-time pass as used. If you ask us to
          email the mapping, we send that mapping to the address you enter and do not save the
          mapping or that email address to an account.
        </li>
      </ul>

      <h3>Private share links and Shared Dreams</h3>
      <p>
        Disciple members can create a private share link for one saved mapping. Anyone who has that
        link can view the mapping, and the follow-up note when one is present, until the link is
        revoked. The shared page is marked noindex.
      </p>
      <p>
        Seeker and Disciple members 18 and older may offer a saved dream and its mapping for Shared
        Dreams. With consent, Dream Realm may show an approved shared dream publicly and use it in
        emails or newsletters. A public shared dream includes the dream text, a short excerpt of the
        mapping, any follow-up note the member chose to include, the dates, and the display name the
        member chose: a first name, initials, or Anonymous. Shared Dreams do not show email
        addresses. A member can withdraw a shared dream from the mapping page, which removes it from
        public view.
      </p>

      <h3>Dream journal</h3>
      <p>
        Seeker and Disciple members can save journal entries. We store the entry title, the text you
        write, and the date. Journal text stays on our servers. Recurring-pattern notes on the
        Disciple journal are computed on our servers from your saved dreams and journal entries.
        Journal text is not sent to the AI provider for that feature.
      </p>

      <h3>Dream Images</h3>
      <p>
        Dream Images are coming soon for Disciple members. While that notice is showing, the site
        does not create a Dream Image and does not send dream text to an image model. If Dream
        Images are turned on later, a Disciple member may request up to 10 per calendar month. To
        create an image, up to the first 800 characters of the saved dream text would be sent to
        the AI image model, and the generated image would be stored with the account as image data.
      </p>

      <h3>Payment information</h3>
      <p>
        Paid plans and the one-time report are processed by Stripe. We do not receive or store your
        full card number. Stripe collects payment details, billing information, and related fraud
        and tax data under its own privacy policy. We store Stripe customer and subscription IDs,
        your plan, and, for one-time purchases, the Checkout session ID and whether that pass has
        been used.
      </p>

      <h3>Technical and usage information</h3>
      <p>
        Our host and infrastructure providers automatically receive standard technical data when you
        use the Service, such as IP address, browser type, device information, requested URLs, and
        timestamps. We use this to operate, secure, and troubleshoot the Service. The current site
        code does not include a separate analytics product, advertising pixel, or tracking tag.
      </p>
      <p>
        The plans page uses a decorative black and gold background drawn by the site itself. It
        does not load a photograph from another website.
      </p>

      <h2>3. How we use information</h2>
      <p>We use the information above to:</p>
      <ul>
        <li>Create and secure your account, keep you signed in, and send a password-reset email when you ask for one</li>
        <li>Generate AI mappings and Dream Images from the dream text you submit</li>
        <li>Save Seeker and Disciple mappings, journal entries, and Dream Images to your account</li>
        <li>Show recurring symbols across saved dreams and journal notes for Disciple members</li>
        <li>Show approved testimonies publicly, and use them in emails or newsletters, when a member has given consent</li>
        <li>Process subscriptions and the one-time report, and manage billing through Stripe</li>
        <li>Let you export saved dreams and journal entries, update your profile, or delete your account</li>
        <li>Respond to support, privacy, and legal requests</li>
        <li>Protect the Service against abuse, fraud, and technical failure</li>
      </ul>
      <p>
        Dream text is sent to the AI provider solely to produce the mapping or image you requested.
        We do not sell personal information. We do not use dream text or journal entries for
        advertising.
      </p>

      <h2>4. AI processing of dream text</h2>
      <p>
        Mappings and Dream Images are generated by AI. Dream text is sent through the Vercel
        AI Gateway. By default, the text model is OpenAI GPT-5.4 nano (`openai/gpt-5.4-nano`) and the
        image model is Black Forest Labs FLUX 3.1 Image (`bfl/flux-3.1-image`). If a mapping cannot
        be completed, the site may retry with Grok 4.7 (`spacexai/grok-4.7`) or Gemini 2.5 Flash
        (`google/gemini-2.5-flash`). The site operator can change those model names in
        configuration. Dreams go through Vercel AI Gateway to the AI model only to produce the
        mapping or image. Requests are restricted to providers with no-training agreements. Vercel
        AI Gateway does not retain prompt content after the request.
        It keeps request metadata such as the model, token usage, and cost. The upstream provider
        may keep data for up to 30 days for abuse monitoring.
      </p>
      <p>
        Please do not include information in a dream description that you do not want processed by
        these providers, such as other people’s private details, government ID numbers, or payment
        card numbers.
      </p>

      <h2>5. How we share information</h2>
      <p>
        We share information with service providers that help us run Dream Realm. They process data
        on our behalf or as independent processors of the data they need to provide their service:
      </p>
      <ul>
        <li>
          <strong>Vercel</strong> — website hosting, serverless functions, and the AI Gateway
        </li>
        <li>
          <strong>OpenAI</strong> — default provider of the text model used through the AI Gateway
        </li>
        <li>
          <strong>Black Forest Labs</strong> — default provider of the Dream Image model used through
          the AI Gateway
        </li>
        <li>
          <strong>Neon</strong> (or another Postgres host configured for the site) — storage of
          accounts, saved dreams, journal entries, Dream Images, and one-time payment passes
        </li>
        <li>
          <strong>Stripe</strong> — checkout, subscriptions, the customer billing portal, and
          payment webhooks
        </li>
        <li>
          <strong>Resend</strong> — delivery of password-reset emails and one-time mapping emails
        </li>
      </ul>
      <p>
        We may also disclose information if required by law, to protect rights and safety, or as
        part of a merger, sale, or transfer of the Service. We do not sell personal information.
      </p>

      <h2>6. Cookies and similar technologies</h2>
      <p>The Service uses a small number of cookies and browser storage items that are needed to make the site work:</p>
      <ul>
        <li>
          <strong>Sign-in cookies.</strong> NextAuth sets session cookies so you stay signed in.
          These cookies are required for account features.
        </li>
        <li>
          <strong>One-time report cookie.</strong> After a successful $20 payment, we set a cookie
          named <code>dream_realm_onetime</code> that stores the Stripe Checkout session ID. It is
          HTTP-only, limited to this site, and expires after 24 hours. It lets you unlock the
          one-time report.
        </li>
        <li>
          <strong>Session storage.</strong> Free and one-time results are stored in your browser’s
          session storage under the key <code>dream-realm-result</code> so the result page can show
          them. This is not a cookie and is cleared when the browser session ends.
        </li>
      </ul>
      <p>
        We do not currently use advertising cookies or a third-party analytics cookie. You can
        block or delete cookies in your browser, but sign-in and the one-time report will not work
        without the cookies described above.
      </p>

      <h2>7. Retention</h2>
      <ul>
        <li>
          Account records, saved dreams, journal entries, Dream Images, private share links, and
          testimonies are kept while your account remains open. A withdrawn or unpublished testimony
          is no longer shown on the public stories page.
        </li>
        <li>
          Free mappings are not stored in our database.
        </li>
        <li>
          One-time reports are not stored in our database. The Stripe session ID and used/unused
          status of a one-time pass are kept so we can honor the purchase and prevent reuse. If you
          email a one-time mapping, the address is used only to send that message.
        </li>
        <li>
          The one-time cookie expires after 24 hours. Session storage lasts for the browser session.
        </li>
        <li>
          Stripe and our hosting providers keep payment, log, and backup records according to their
          own retention practices and legal duties.
        </li>
      </ul>
      <p>
        If you delete your account, we delete the account row and, by database cascade, the saved
        dreams, journal entries, and Dream Images tied to that account. Copies may remain for a
        short time in backups, logs, or with processors until those copies expire. Stripe may keep
        payment records as required for tax, accounting, and fraud prevention. Deleting an account
        does not by itself cancel a Stripe subscription; cancel billing in the customer portal or
        contact us.
      </p>

      <h2>8. Access, export, and deletion</h2>
      <p>If you have a Seeker or Disciple account, you can:</p>
      <ul>
        <li>View saved dreams, mappings, and journal entries while signed in</li>
        <li>Update your name and password on the Account page</li>
        <li>Download a copy of your email, name, plan, saved dreams, and journal entries using Export My Data</li>
        <li>Delete your account from the Account page</li>
      </ul>
      <p>
        The in-app export currently includes saved dreams and journal entries. It does not include
        Dream Image files. You may ask us for a copy of Dream Images, a correction, or deletion by
        writing to <LegalPlaceholder>[CONTACT EMAIL]</LegalPlaceholder>. If you do not have an
        account, or you cannot sign in, contact us at the same address and we will respond as
        required by applicable law.
      </p>
      <p>
        Depending on where you live, you may have additional rights, such as the right to know,
        access, correct, delete, or receive a copy of personal information, or to appeal a decision.
        We will not discriminate against you for exercising a privacy right.
      </p>

      <h2>9. Children</h2>
      <p>
        The Service is not directed to children under 13, and we do not knowingly collect personal
        information from children under 13. Accounts and paid plans are intended for adults. If you
        believe a child under 13 has provided personal information, contact us at{' '}
        <LegalPlaceholder>[CONTACT EMAIL]</LegalPlaceholder> and we will delete it.
      </p>

      <h2>10. Security</h2>
      <p>
        We take reasonable measures to protect information. Passwords are stored as bcrypt hashes.
        Sign-in sessions use signed tokens. Payment card data is handled by Stripe. The site is
        served over HTTPS in production. No method of transmission or storage is completely secure,
        and we cannot guarantee absolute security. Please use a unique password and keep it
        confidential.
      </p>

      <h2>11. International processing</h2>
      <p>
        We and our processors may store or process information in the United States and other
        countries where those providers operate. Those countries may have different data-protection
        laws than your home country.
      </p>

      <h2>12. Changes to this policy</h2>
      <p>
        We may update this Privacy Policy from time to time. The effective date at the top of this
        page will change when we do. Continued use of the Service after an update means you accept
        the revised policy, except where applicable law requires a different form of notice or
        consent.
      </p>

      <h2>13. Contact</h2>
      <p>
        <LegalPlaceholder>[COMPANY NAME]</LegalPlaceholder>
        <br />
        <LegalPlaceholder>[MAILING ADDRESS]</LegalPlaceholder>
        <br />
        <LegalPlaceholder>[CONTACT EMAIL]</LegalPlaceholder>
      </p>
    </LegalPage>
  )
}
