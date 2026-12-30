import type { Metadata } from 'next'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { FAQ_GROUPS, faqJsonLd } from '@/lib/faq'

export const metadata: Metadata = {
  title: 'About Dream Realm',
  description: 'Why Dream Realm exists: a private place to record dreams, study Scripture, and notice returning patterns.',
}

export default function AboutPage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <article className="about-doc">
        <h1>About Dream Realm</h1>
        <p>
          There was a time in my life when I didn&apos;t give dreams much thought. Then I felt convicted to start keeping a dream journal. The more I wrote my dreams down, the more it seemed Jesus was giving me dreams, sometimes four or five nights a week.
        </p>
        <p>
          Some of those dreams came to pass the very next day. Others I&apos;m still waiting on. But my journal was just a document full of entries, and I had no way to see the patterns running through them. I came to believe that many dreams go unrealized, not because they don&apos;t matter, but because nothing helps us keep track of them, connect them and notice what keeps returning.
        </p>
        <p>
          Dream Realm was built for that. It&apos;s a place to record your dreams, explore what Scripture may say about their symbols, and look back over time to see patterns you might otherwise miss. You can compare them with what&apos;s happening in your life today.
        </p>

        <h2>Why Dream Realm</h2>
        <p>
          <strong>Scripture is full of dreams.</strong> God spoke through dreams to Joseph, Jacob, Daniel, Solomon, Joseph the husband of Mary and the wise men. Joel 2:28 says &quot;your old men shall dream dreams.&quot; Dream Realm keeps the conversation about your dreams rooted in the Bible, not in secular dream dictionaries.
        </p>
        <p>
          <strong>Study that used to take hours.</strong> Finding the Hebrew or Greek behind a symbol, its Strong&apos;s number and the related verses once took a concordance and an afternoon. Dream Realm gathers them for you in a moment.
        </p>
        <p>
          <strong>See the patterns.</strong> Most dreams are forgotten or buried in a notebook. Dream Realm helps you see what keeps returning over weeks and months.
        </p>
        <p>
          <strong>Humble by design.</strong> Dream Realm never says &quot;God is telling you…&quot; Every reading is offered as a possibility for your own study and reflection, and it points you back to prayer, Scripture and trusted biblical counsel. &quot;Prove all things; hold fast that which is good.&quot; (1 Thessalonians 5:21)
        </p>
        <p>
          <strong>Private and personal.</strong> Some dreams are too personal to share right away. Dream Realm gives you a quiet place to reflect before you bring them to God in prayer and to the people you trust.
        </p>

        <h2>A study tool, not a prophet</h2>
        <p>
          Dream Realm uses AI the way you might use a concordance or a commentary: to help you study. It doesn&apos;t replace the Holy Spirit, your pastor, or your own time in the Word. Every result should be weighed against Scripture.
        </p>
        <blockquote className="about-quote">
          &quot;For God speaketh once, yea twice, yet man perceiveth it not. In a dream, in a vision of the night…&quot; (Job 33:14–15)
        </blockquote>

        <section className="about-faq" id="faq" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Frequently Asked Questions</h2>
          {FAQ_GROUPS.map((group) => (
            <div className="faq-group" key={group.heading}>
              <h3>{group.heading}</h3>
              {group.items.map((item) => (
                <details className="faq-item" key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          ))}
        </section>
      </article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd()) }}
      />
      <OwnerFooter />
    </div>
  )
}
