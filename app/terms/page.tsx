import type { Metadata } from 'next'
import { LegalPage, LegalPlaceholder } from '@/components/owner/LegalPage'

export const metadata: Metadata = {
  title: 'Terms of Service — Dream Realm',
  description: 'Terms governing use of Dream Realm, including accounts, billing, and AI mappings.',
  openGraph: {
    title: 'Terms of Service — Dream Realm',
    description: 'Terms governing use of Dream Realm, including accounts, billing, and AI mappings.',
  },
  twitter: {
    title: 'Terms of Service — Dream Realm',
    description: 'Terms governing use of Dream Realm, including accounts, billing, and AI mappings.',
  },
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These Terms of Service (“Terms”) are an agreement between you and{' '}
        <LegalPlaceholder>[COMPANY NAME]</LegalPlaceholder> (“we,” “us,” or “our”) for use of
        www.dream-realm.com and the Dream Realm service (the “Service”). By visiting the site,
        creating an account, submitting a dream, or purchasing a plan or report, you agree to these
        Terms and to our Privacy Policy.
      </p>
      <p>
        If you do not agree, do not use the Service. Contact:{' '}
        <LegalPlaceholder>[CONTACT EMAIL]</LegalPlaceholder>,{' '}
        <LegalPlaceholder>[MAILING ADDRESS]</LegalPlaceholder>.
      </p>

      <h2>1. The Service</h2>
      <p>
        Dream Realm is an AI-powered biblical dream mapping platform. It offers a free
        symbol mapping, paid Seeker and Disciple subscriptions, and a $20 one-time Disciple report.
        Features include Scripture-oriented mappings, saved dream history, a journal, and,
        for Seeker and Disciple members, Dream Images, which are coming soon.
      </p>
      <p>
        We may change, suspend, or discontinue features. Plan descriptions on the site explain what
        each option currently includes.
      </p>

      <h2>2. Accounts and eligibility</h2>
      <ul>
        <li>You must be at least 18 years old, or the age of majority in your place of residence, to create an account or make a purchase.</li>
        <li>You must provide a valid email address and a password of at least 8 characters.</li>
        <li>You are responsible for activity on your account and for keeping your password confidential.</li>
        <li>You may not share an account or create an account for someone else without authority.</li>
        <li>We may suspend or close an account that violates these Terms or that we reasonably believe is being misused.</li>
      </ul>
      <p>
        A free mapping does not require an account. Seeker and Disciple features require an account
        and an active paid plan. The one-time report does not require an account.
      </p>

      <h2>3. Plans, billing, renewals, and cancellation</h2>
      <p>Current prices shown on the site are:</p>
      <ul>
        <li>
          <strong>Free:</strong> no charge. The mapping is not saved.
        </li>
        <li>
          <strong>Seeker:</strong> $16 per month, or $160 per year (2 months free). Account, saved
          dreams, journal, and Strong’s numbers.
        </li>
        <li>
          <strong>Disciple:</strong> $29 per month, or $290 per year (2 months free). Everything in
          Seeker, plus fuller original-language notes, recurring journal patterns, and printable
          mappings. Dream Images are coming soon as credit packs for Seeker and Disciple members.
        </li>
        <li>
          <strong>One-time Disciple report:</strong> $20 for a single Disciple-level report. It is
          not saved to an account.
        </li>
      </ul>
      <p>
        Payments are processed by Stripe. We do not store full card numbers. Taxes may apply where
        required.
      </p>
      <h3>Subscriptions</h3>
      <p>
        Seeker and Disciple are subscriptions billed monthly or yearly, as chosen at checkout.
        They renew automatically at the end of each billing period until you cancel. Stripe charges
        the payment method on file at the start of each billing period. You can update payment
        details or cancel through Manage Subscription on the Account page, which opens the Stripe
        customer portal. Members can also switch between Seeker and Disciple, and between monthly
        and yearly billing, from that portal. Plan changes take effect right away. Moving to a
        lower plan gives a prorated credit toward future bills.
      </p>
      <p>
        If you cancel, the subscription remains active through the end of the period you already
        paid for, unless Stripe or applicable law requires otherwise. After that period, paid
        features end. Saved content remains on the account until you delete the account, subject to
        the Privacy Policy.
      </p>
      <p>
        If a renewal payment fails, we may suspend paid features until payment succeeds. We may
        change subscription prices with notice. A price change applies to later billing periods
        after notice, not to a period you have already paid.
      </p>
      <h3>Refunds for subscriptions</h3>
      <p>
        Subscription fees are charged in advance for the monthly or yearly period. Except where
        required by law, fees already charged are non-refundable, including for unused time after
        you cancel. If you believe you were charged in error, contact{' '}
        <LegalPlaceholder>[CONTACT EMAIL]</LegalPlaceholder> within 14 days of the charge.
      </p>
      <h3>Refunds for the one-time report</h3>
      <p>
        The $20 one-time report is a digital purchase. If payment succeeds and we cannot generate
        the report because of a failure on our side, contact us and we will retry the report or
        refund the purchase. Once the report has been generated and shown to you, the purchase is
        complete and, except where required by law, non-refundable. The report is not stored on an
        account; copy it if you want to keep it.
      </p>

      <h2>4. AI-generated mappings — important disclaimer</h2>
      <p>
        Mappings, symbol notes, Scripture references, Strong’s numbers, reflection text, and
        Dream Images are generated by artificial intelligence. They are offered for personal
        reflection, study, and spiritual encouragement only.
      </p>
      <p>
        They are <strong>not</strong> professional medical, psychological, counseling, legal,
        financial, or pastoral advice. They are <strong>not</strong> prophecy, a word from God, or
        a substitute for prayer, Scripture, the Holy Spirit, your pastor, or trusted spiritual
        advisors. They may be incomplete, inaccurate, or unsuitable for your situation.
      </p>
      <p>
        Do not make medical, mental-health, relationship, financial, or other important decisions
        based solely on a mapping from this Service. If you are in crisis or need professional
        care, contact a qualified professional or local emergency services.
      </p>
      <p>
        You remain responsible for testing every result against Scripture and for any action you
        take after reviewing a mapping.
      </p>

      <h2>5. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use the Service for any unlawful purpose</li>
        <li>Submit content that is illegal, threatening, harassing, or that exploits or harms a minor</li>
        <li>Submit another person’s private information without a right to do so</li>
        <li>Attempt to probe, disrupt, or gain unauthorized access to the Service, accounts, or data</li>
        <li>Interfere with other users or with the operation of the site</li>
        <li>Scrape, reverse engineer, or overload the Service, except as allowed by law</li>
        <li>Resell, republish, or commercially exploit mappings or Dream Images as a competing service without permission</li>
        <li>Use the Service to generate content that you present as professional advice or as divine revelation</li>
        <li>Circumvent plan limits, payment, or the one-time pass</li>
      </ul>
      <p>
        Dream text is treated as a dream description. We may refuse or remove content and suspend
        access if we reasonably believe these rules have been broken.
      </p>

      <h2>6. Your content and our license to process it</h2>
      <p>
        You keep ownership of the dream text, journal entries, and other content you submit (“User
        Content”). You represent that you have the right to submit that content.
      </p>
      <p>
        You grant us a non-exclusive, worldwide license to host, store, reproduce, process,
        transmit, and display User Content as needed to operate the Service. That license includes
        sending dream text to our AI providers to generate mappings and Dream Images,
        saving Seeker and Disciple mappings to your account, showing your content back to you, and
        making backups. The license ends when the content is deleted from the Service, except for
        copies retained in backups, logs, or by processors for a limited time, and except where we
        must keep information to comply with law or resolve disputes.
      </p>
      <p>
        Free and one-time results are not saved to an account. You are responsible for copying
        anything you want to keep.
      </p>

      <h2>7. Our intellectual property</h2>
      <p>
        The Service, including its software, design, text, and branding, belongs to us or our
        licensors. These Terms do not give you ownership of the Service. You may use mappings and
        Dream Images for your personal, non-commercial reflection. AI output may not be unique, and
        we do not promise that a mapping or image is original or that you receive exclusive rights
        in it.
      </p>

      <h2>8. Third-party services</h2>
      <p>
        The Service relies on third parties, including Vercel, the Vercel AI Gateway, OpenAI (the
        default text model provider), Black Forest Labs (the default Dream Image model provider),
        Stripe, and a Postgres database host. Their own terms and privacy policies apply to their
        services. We are not responsible for third-party sites or services we do not control.
      </p>

      <h2>9. Disclaimer of warranties</h2>
      <p>
        THE SERVICE IS PROVIDED “AS IS” AND “AS AVAILABLE.” TO THE FULLEST EXTENT PERMITTED BY LAW,
        WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A
        PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT MAPPINGS WILL BE
        ACCURATE, COMPLETE, OR SPIRITUALLY AUTHORITATIVE, OR THAT THE SERVICE WILL BE UNINTERRUPTED
        OR ERROR-FREE.
      </p>

      <h2>10. Limitation of liability</h2>
      <p>
        TO THE FULLEST EXTENT PERMITTED BY LAW, <LegalPlaceholder>[COMPANY NAME]</LegalPlaceholder>{' '}
        AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS WILL NOT BE LIABLE FOR INDIRECT,
        INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR FOR LOST PROFITS,
        LOST DATA, OR SPIRITUAL, EMOTIONAL, OR RELATIONAL HARM, ARISING FROM THE SERVICE OR THESE
        TERMS.
      </p>
      <p>
        TO THE FULLEST EXTENT PERMITTED BY LAW, OUR TOTAL LIABILITY FOR ANY CLAIM ARISING OUT OF
        THE SERVICE OR THESE TERMS WILL NOT EXCEED THE GREATER OF (A) THE AMOUNT YOU PAID US FOR
        THE SERVICE IN THE THREE MONTHS BEFORE THE CLAIM OR (B) TWENTY U.S. DOLLARS.
      </p>
      <p>
        Some places do not allow certain limitations. In those places, our liability is limited to
        the maximum extent permitted by law.
      </p>

      <h2>11. Indemnity</h2>
      <p>
        You agree to indemnify and hold harmless <LegalPlaceholder>[COMPANY NAME]</LegalPlaceholder>{' '}
        from claims, damages, and expenses (including reasonable attorneys’ fees) arising from your
        User Content, your use of the Service, or your violation of these Terms or of law.
      </p>

      <h2>12. Termination</h2>
      <p>
        You may stop using the Service at any time and may delete your account from the Account
        page. Deleting an account removes saved dreams, journal entries, and Dream Images from the
        live database, as described in the Privacy Policy. Cancel any active subscription in the
        billing portal so you are not charged again.
      </p>
      <p>
        We may suspend or end access if you violate these Terms, if required by law, or if we
        discontinue the Service. Provisions that by their nature should survive, including
        ownership, disclaimers, limitation of liability, and indemnity, will survive termination.
      </p>

      <h2>13. Governing law</h2>
      <p>
        These Terms are governed by the laws of <LegalPlaceholder>[STATE]</LegalPlaceholder>,{' '}
        <LegalPlaceholder>[COUNTRY]</LegalPlaceholder>, without regard to conflict-of-law rules.
        Courts located in <LegalPlaceholder>[STATE]</LegalPlaceholder>,{' '}
        <LegalPlaceholder>[COUNTRY]</LegalPlaceholder> will have exclusive jurisdiction, except
        where applicable law gives you the right to bring a claim in your home courts.
      </p>

      <h2>14. Changes to these Terms</h2>
      <p>
        We may update these Terms from time to time. The effective date at the top of this page
        will change when we do. If you continue to use the Service after an update, you accept the
        revised Terms, except where applicable law requires additional notice or consent. If you do
        not agree, stop using the Service and cancel any subscription.
      </p>

      <h2>15. Contact</h2>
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
