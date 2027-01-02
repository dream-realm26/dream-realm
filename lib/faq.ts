export type FaqPlanBlock = {
  title: string
  intro?: string
  items?: string[]
}

export type FaqItem = {
  id?: string
  question: string
  answer: string
  plans?: FaqPlanBlock[]
}

export type FaqGroup = {
  heading: string
  items: FaqItem[]
}

const FAQ_LINK = /\[([^\]]+)\]\(([^)]+)\)/g

export function faqAnswerText(answer: string) {
  return answer.replace(FAQ_LINK, '$1')
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    heading: 'Faith and approach',
    items: [
      {
        question: 'Is it biblical to use AI to map dreams?',
        answer:
          'Dream Realm uses AI as a study aid. See [Humble by design](#humble-by-design) for how that study is meant to sit beside prayer, Scripture, and time in the Word.',
      },
      {
        question: 'Does Dream Realm claim to speak for God?',
        answer:
          'No. A Dream Mapping is only a possibility for study. See [What We Believe](#what-we-believe).',
      },
      {
        question: 'Do all dreams have a spiritual meaning?',
        answer:
          'Not every dream is a message. See [What We Believe](#what-we-believe).',
      },
      {
        question: 'What if a mapping doesn\'t match my situation, or doesn\'t feel right?',
        answer:
          'A mapping may be incomplete or unsuitable for a particular situation. Scripture encourages care: “try the spirits whether they are of God” (1 John 4:1). A mapping that feels unsettled may be set beside Scripture, prayer, and the counsel of a pastor or trusted believer.',
      },
      {
        question: 'Which Bible translation do you use?',
        answer:
          'Dream Realm uses the King James Version (KJV).',
      },
      {
        question: 'Can I trust the Hebrew and Greek words and Strong\'s numbers?',
        answer:
          'Paid mappings look up the Hebrew or Greek word and Strong’s number from verified lexicons, and they show the King James Version text for each cited passage. Acts 17:11 says the Bereans “searched the scriptures daily,” and a concordance or trusted reference can still help as you study.',
      },
      {
        question: 'Should I make decisions based on a mapping?',
        answer:
          'A mapping is offered for study and reflection. See [What We Believe](#what-we-believe).',
      },
    ],
  },
  {
    heading: 'Using the site',
    items: [
      {
        question: 'How does it work?',
        answer:
          'The steps are listed in [How it works](#how-it-works). The [Help page](/help) also shows where to enter a dream.',
      },
      {
        question: 'What\'s the difference between Free, Seeker, Disciple and the one-time report?',
        answer: [
          'Free: A short symbol mapping. It isn\'t saved.',
          '',
          'Seeker, $16/month or $160/year: Everything in Free, plus:',
          '- Saved mappings and a journal',
          '- Strong\'s numbers',
          '- Similar Scripture passages',
          '- A prayer prompt and a private follow-up note',
          '',
          'Disciple, $29/month or $290/year: Everything in Seeker, plus:',
          '- Fuller original-language notes',
          '- Your Patterns',
          '- Private share links and printable mappings',
          '',
          'One-time report, $20: One Disciple-level mapping with similar passages, a prayer prompt and printing. It isn\'t saved to an account.',
          '',
          'Dream Images (coming soon): a separate one-time add-on, not part of the Seeker or Disciple monthly or yearly subscription. Credit packs: 5 for $4, 12 for $8, 30 for $15. One credit makes one image. Credits do not expire, and packs never renew automatically. Seeker and Disciple images are saved with your dreams. Free and one-time images are emailed to you and not stored.',
        ].join('\n'),
        plans: [
          {
            title: 'Free',
            intro: 'A short symbol mapping. It isn\'t saved.',
          },
          {
            title: 'Seeker, $16/month or $160/year',
            intro: 'Everything in Free, plus:',
            items: [
              'Saved mappings and a journal',
              'Strong\'s numbers',
              'Similar Scripture passages',
              'A prayer prompt and a private follow-up note',
            ],
          },
          {
            title: 'Disciple, $29/month or $290/year',
            intro: 'Everything in Seeker, plus:',
            items: [
              'Fuller original-language notes',
              'Your Patterns',
              'Private share links and printable mappings',
            ],
          },
          {
            title: 'One-time report, $20',
            intro: 'One Disciple-level mapping with similar passages, a prayer prompt and printing. It isn\'t saved to an account.',
          },
        ],
      },
      {
        question: 'How do I reset my password?',
        answer:
          'On the Sign In page, choose Forgot password and enter your account email. If an account exists, Dream Realm sends a reset link that expires after 1 hour and can be used once. After you choose a new password of at least 8 characters, sign in again.',
      },
      {
        question: 'Can I record a dream from the past?',
        answer:
          'Yes. Date limits are listed in [How it works](#how-it-works).',
      },
      {
        question: 'Can I speak my dream instead of typing it?',
        answer:
          'Yes, where the browser supports speech recognition. See [How it works](#how-it-works).',
      },
      {
        question: 'What is Your Patterns?',
        answer:
          'Your Patterns is a Disciple tab on Dream Mapping. See the [Help page](/help).',
      },
      {
        question: 'What\'s the difference between Dream Mapping and the Journal?',
        answer:
          'Dream Mapping holds saved mappings. The Journal holds personal reflections. See the [Help page](/help).',
      },
      {
        id: 'faq-sharing',
        question: 'Can I share a mapping with my pastor or a friend?',
        answer:
          'Disciple members can create a private share link for one mapping. After “What came of this dream?” is saved, Disciple members can also use Share this story, which opens the member’s own email app with that private link, or copy the link. The shared page shows the mapping and, when present, what actually happened. The link is marked noindex and can be revoked from the mapping page. A revoked link no longer opens the mapping. Seeker and Disciple members 18 and older can offer a saved dream and its mapping on Shared Dreams. The member chooses a display name and must give consent. The shared dream stays pending until it is reviewed. It can be withdrawn from the mapping page at any time, which removes it from public view.',
      },
      {
        question: 'Can I download or print my mappings?',
        answer:
          'Disciple mappings include a Download PDF button, which opens the browser print dialog with a print layout. The one-time report includes a Download PDF button that saves a PDF file, and an Email my mapping option. Seeker mappings show that printing is available on Disciple. Free mappings can be copied from the result page.',
      },
      {
        question: 'Why did my mapping fail, and what do I do?',
        answer:
          'A mapping can fail if the dream is empty, the text is too long, a plan limit is reached, or the study tool is temporarily unavailable. Some dream content can be hard for the study tool to process. The form shows the reason when it can. Waiting a moment and submitting again is the usual next step. A failed one-time report can be tried again while that purchase is still unused.',
      },
    ],
  },
  {
    heading: 'Privacy',
    items: [
      {
        question: 'Who can see my dreams?',
        answer:
          'Saved Seeker and Disciple mappings stay on the signed-in account unless they are shared. Sharing details are listed in [the sharing answer](#faq-sharing). Dream text is also sent to the AI provider so the requested mapping can be generated. The [Privacy Policy](/privacy) lists the service providers involved.',
      },
      {
        question: 'Are free mappings saved?',
        answer:
          'No. A free mapping is not stored in the database. The result is held in the browser’s session storage so the result page can show it, and it is gone when that browser session ends. A one-time $20 mapping is also not saved on the site. The only ways to keep that mapping are to email it or download the PDF file.',
      },
      {
        question: 'Is my dream used to train AI?',
        answer:
          'No. Dreams are sent to an AI service only to create the mapping, and Dream Realm requires providers that agree not to use them for training. The AI service may keep a copy for up to 30 days for safety checks before deleting it.',
      },
      {
        question: 'Can I delete my dreams or my account?',
        answer:
          'Journal entries can be deleted from the Journal. A saved Dream Mapping can be deleted from the mapping page or the Dream Mapping list, after a confirmation. Deleting the account from the Account page removes the account and, by database cascade, its saved dreams, journal entries, and Dream Images. Copies may remain for a time in backups, as the Privacy Policy describes. Deleting an account leaves any subscription in place until it is canceled in the billing portal.',
      },
      {
        question: 'Will you email me?',
        answer:
          'Marketing emails are optional. They are sent only if the account opts in at sign-up or in Account settings. Those emails can be stopped with the unsubscribe link or from Account settings.',
      },
    ],
  },
  {
    heading: 'Billing',
    items: [
      {
        question: 'How do I cancel or change my plan?',
        answer:
          'Manage Subscription on the Account page opens the Stripe customer portal. Payment details can be updated, a subscription can be canceled, and Seeker and Disciple can be switched, including monthly and yearly billing. Plan changes take effect right away. Moving to a lower plan gives a prorated credit toward future bills. After cancellation, paid access continues through the end of the period already paid, unless Stripe or applicable law requires otherwise.',
      },
      {
        question: 'What does the yearly plan include?',
        answer:
          'Yearly billing is the same Seeker or Disciple plan, paid once a year. Seeker is $160 per year and Disciple is $290 per year. The plans page describes yearly billing as 2 months free compared with the monthly prices of $16 and $29.',
      },
      {
        question: 'Do you offer refunds?',
        answer:
          'The Terms say subscription fees already charged are non-refundable except where the law requires otherwise, including unused time after cancellation. A charge believed to be in error can be raised within 14 days. If a $20 one-time payment succeeds and the report cannot be generated because of a failure on the site’s side, the Terms say the report will be retried or the purchase refunded. Once that report has been generated and shown, the purchase is complete and, except where the law requires otherwise, non-refundable.',
      },
      {
        question: 'Is my payment information safe?',
        answer:
          'Payments are processed by Stripe. Dream Realm receives no full card numbers and stores none. The site stores Stripe customer and subscription identifiers, the plan, and, for a one-time purchase, the Checkout session ID and whether that pass has been used.',
      },
    ],
  },
]

export function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faqAnswerText(item.answer),
        },
      })),
    ),
  }
}
