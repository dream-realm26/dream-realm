export type FaqItem = {
  question: string
  answer: string
}

export type FaqGroup = {
  heading: string
  items: FaqItem[]
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    heading: 'Faith and approach',
    items: [
      {
        question: 'Is it biblical to use AI to map dreams?',
        answer:
          'Dream Realm uses AI the way a person might use a concordance or a commentary: as a study aid, not as a voice of its own. Scripture speaks of dreams, “your old men shall dream dreams” (Joel 2:28), and it also says, “Prove all things; hold fast that which is good” (1 Thessalonians 5:21). A mapping may sit beside that kind of careful study, prayer, and biblical counsel.',
      },
      {
        question: 'Does Dream Realm claim to speak for God?',
        answer:
          'No. Dream Realm never claims to speak for God. Joseph asked, “Do not interpretations belong to God?” (Genesis 40:8). A mapping is offered only as a possibility for personal study and reflection, and it points back to prayer, Scripture, and trusted biblical counsel.',
      },
      {
        question: 'Do all dreams have a spiritual meaning?',
        answer:
          'Scripture leaves room for both. Ecclesiastes 5:3 says, “a dream cometh through the multitude of business,” which may simply reflect the press of daily life. Numbers 12:6 also says the Lord “will speak unto him in a dream.” Some dreams may be meaningful, and others may be ordinary. Any possible meaning is offered tentatively.',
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
          'A mapping is for reflection and study, not a word from God and not advice for an important decision. Scripture encourages seeking the Lord: “Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths” (Proverbs 3:5–6). It also says, “in the multitude of counsellors there is safety” (Proverbs 11:14), and “If any of you lack wisdom, let him ask of God” (James 1:5).',
      },
    ],
  },
  {
    heading: 'Using the site',
    items: [
      {
        question: 'How does it work?',
        answer:
          'A dream is typed, or spoken with the microphone where the browser supports it, and an optional dream date can be set. The site sends the dream text to an AI model and returns a mapping. Free and one-time results appear in the browser for that session. Seeker and Disciple mappings are saved to the account.',
      },
      {
        question: 'What\'s the difference between Free, Seeker, Disciple and the one-time report?',
        answer:
          'Free is a short symbol mapping and is not saved. Seeker is $16 per month or $160 per year and adds Strong’s numbers, saved mappings, a journal, similar Scripture passages, a prayer prompt, and a private follow-up note. Disciple is $29 per month or $290 per year and adds fuller original-language notes, Your Patterns, private share links, printable mappings, and up to 10 AI-generated dream images a month. Allow your words to be transformed into an image. The goal is to start letting your creativity flow freely and see what God does with it. (Note: the image may not be exact.) The one-time report is $20 for one Disciple-level mapping. It is not saved to an account, and it includes similar passages, a prayer prompt, and printing.',
      },
      {
        question: 'How do I reset my password?',
        answer:
          'On the Sign In page, choose Forgot password and enter your account email. If an account exists, Dream Realm sends a reset link that expires after 1 hour and can be used once. After you choose a new password of at least 8 characters, sign in again.',
      },
      {
        question: 'Can I record a dream from the past?',
        answer:
          'Yes. Each dream form has an optional Date of dream. It defaults to today, cannot be a future date, and cannot be earlier than 1900. A saved mapping’s dream date can also be edited later from Dream Mapping.',
      },
      {
        question: 'Can I speak my dream instead of typing it?',
        answer:
          'Yes, where the browser supports speech recognition. The microphone opens a capture screen, and the transcript can be placed in the dream field and edited before submitting. If speech recognition is unavailable, or the microphone is blocked, the form still accepts typed text.',
      },
      {
        question: 'What is Your Patterns?',
        answer:
          'Your Patterns is a Disciple tab on Dream Mapping. It groups symbols with the same meaning into one entry. Symbols that appear in the King James Version are shown first with a verified verse. Other recurring symbols appear below in a No biblical link section. It also shows how often each symbol and verse appears, when it was first and last seen, and how those notes change over time. No new AI request is made.',
      },
      {
        question: 'What\'s the difference between Dream Mapping and the Journal?',
        answer:
          'Dream Mapping holds saved dream mappings, search, dream dates, and, for Disciple, Your Patterns. The Journal is a private place for personal reflections and feelings about dreams. Journal entries can be written, edited, dated, and deleted. Scripture says, “Write the vision, and make it plain” (Habakkuk 2:2), and a written record may help a dream stay clear enough to revisit.',
      },
      {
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
          'A mapping can fail if the dream is empty, the text is too long, a plan limit is reached, or the study tool is temporarily unavailable. Some dream images can also be hard for the study tool to handle. The form shows the reason when it can. Waiting a moment and submitting again is the usual next step. A failed one-time report can be tried again while that purchase is still unused.',
      },
    ],
  },
  {
    heading: 'Privacy',
    items: [
      {
        question: 'Who can see my dreams?',
        answer:
          'Saved Seeker and Disciple mappings stay on the signed-in account. A Disciple share link shows one mapping to anyone who has that link, until the link is revoked. A shared dream appears only after the member consents and it is approved. The public page shows the chosen display name, which may be a first name, initials, or Anonymous. It does not show an email address. Withdrawing the shared dream removes it from public view. Dream text is also sent to the AI provider so the requested mapping can be generated. The Privacy Policy lists the service providers involved.',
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
          'Journal entries can be deleted from the Journal. Saved dream mappings have no separate delete control. Deleting the account from the Account page removes the account and, by database cascade, its saved dreams, journal entries, and Dream Images. Copies may remain for a time in backups, as the Privacy Policy describes. Deleting an account leaves any subscription in place until it is canceled in the billing portal.',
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
          text: item.answer,
        },
      })),
    ),
  }
}
