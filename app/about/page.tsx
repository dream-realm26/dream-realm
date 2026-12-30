import type { Metadata } from 'next'
import Link from 'next/link'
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
        <nav className="about-inpage" aria-label="On this page">
          <a href="#how-it-works">How it works</a>
          <a href="#what-we-believe">What We Believe</a>
          <a href="#faq">FAQ</a>
        </nav>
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
          <strong>Humble by design.</strong> Dream Realm never says &quot;God is telling you…&quot; Every interpretation is offered as a possibility for your own study and reflection, and it points you back to prayer, Scripture and trusted biblical counsel. &quot;Prove all things; hold fast that which is good.&quot; (1 Thessalonians 5:21)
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

        <p className="about-stories">
          <Link href="/testimonies">Stories that unfolded</Link>
        </p>

        <section className="about-how" id="how-it-works" aria-labelledby="how-it-works-heading">
          <h2 id="how-it-works-heading">How it works</h2>
          <ol className="about-how-grid">
            <li>
              <span className="about-how-num">1</span>
              <h3>Write or speak your dream</h3>
              <p>Type the dream, or speak it where the browser supports voice capture. The date can be set to the day of the dream, including an earlier day.</p>
            </li>
            <li>
              <span className="about-how-num">2</span>
              <h3>Receive an interpretation</h3>
              <p>The interpretation offers possible symbolic meanings, Scripture references, and Hebrew and Greek word studies. The wording stays tentative, and an interpretation is never advice.</p>
              <p className="about-how-plan">Free interpretations give a short symbol overview. Seeker and Disciple add Strong’s numbers and similar Scripture passages. Disciple adds fuller Hebrew and Greek notes. A prayer prompt is on Seeker, Disciple, and the one-time report.</p>
            </li>
            <li>
              <span className="about-how-num">3</span>
              <h3>Pray and reflect</h3>
              <p>Personal reflections can be kept in My Journal. An interpretation may point back to prayer and to biblical and spiritual counsel for personal discernment.</p>
              <p className="about-how-plan">My Journal is a Seeker and Disciple feature. The prayer prompt is on Seeker, Disciple, and the one-time report.</p>
            </li>
            <li>
              <span className="about-how-num">4</span>
              <h3>Look back</h3>
              <p>A saved interpretation can hold a private note for “How did this unfold?” Recurring symbols can be seen over time.</p>
              <p className="about-how-plan">The follow-up note is on Seeker and Disciple. Your Patterns is on Disciple.</p>
            </li>
          </ol>
        </section>

        <section className="about-believe" id="what-we-believe" aria-labelledby="what-we-believe-heading">
          <h2 id="what-we-believe-heading">What We Believe</h2>
          <ol className="about-believe-grid">
            <li>
              <span className="about-how-num">1</span>
              <p>The Bible is God&apos;s Word and the final authority. Every dream and every interpretation is weighed against Scripture, never placed above it.</p>
              <p className="about-believe-verse">
                <em>&quot;All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness.&quot;</em> 2 Timothy 3:16
              </p>
            </li>
            <li>
              <span className="about-how-num">2</span>
              <p>Jesus Christ is Lord. God has spoken most fully through His Son, and no dream or vision replaces Him.</p>
              <p className="about-believe-verse">
                <em>&quot;God, who at sundry times and in divers manners spake in time past unto the fathers by the prophets, hath in these last days spoken unto us by his Son.&quot;</em> Hebrews 1:1–2
              </p>
            </li>
            <li>
              <span className="about-how-num">3</span>
              <p>God can still speak through dreams. Scripture shows God speaking to people in the night, and He has promised to pour out His Spirit.</p>
              <p className="about-believe-verse">
                <em>&quot;And it shall come to pass afterward, that I will pour out my spirit upon all flesh... your old men shall dream dreams, your young men shall see visions.&quot;</em> Joel 2:28
              </p>
              <p className="about-believe-verse">
                <em>&quot;For God speaketh once, yea twice, yet man perceiveth it not. In a dream, in a vision of the night.&quot;</em> Job 33:14–15
              </p>
            </li>
            <li>
              <span className="about-how-num">4</span>
              <p>Not every dream is a message. Some dreams simply come from the cares of the day.</p>
              <p className="about-believe-verse">
                <em>&quot;For a dream cometh through the multitude of business.&quot;</em> Ecclesiastes 5:3
              </p>
            </li>
            <li>
              <span className="about-how-num">5</span>
              <p>Interpretation belongs to God. Dream Realm offers possible meanings for study, not final answers or predictions.</p>
              <p className="about-believe-verse">
                <em>&quot;Do not interpretations belong to God?&quot;</em> Genesis 40:8
              </p>
            </li>
            <li>
              <span className="about-how-num">6</span>
              <p>Everything should be tested. Interpretations are meant to be weighed prayerfully against the Word.</p>
              <p className="about-believe-verse">
                <em>&quot;Prove all things; hold fast that which is good.&quot;</em> 1 Thessalonians 5:21
              </p>
            </li>
            <li>
              <span className="about-how-num">7</span>
              <p>Wisdom comes through prayer and godly counsel. We believe in seeking the Lord and trusted spiritual counsel, not leaning on a website.</p>
              <p className="about-believe-verse">
                <em>&quot;If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.&quot;</em> James 1:5
              </p>
              <p className="about-believe-verse">
                <em>&quot;In the multitude of counsellors there is safety.&quot;</em> Proverbs 11:14
              </p>
            </li>
          </ol>
        </section>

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
