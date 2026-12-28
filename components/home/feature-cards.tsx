const FEATURES = [
  {
    title: 'Free Interpretation',
    description: 'Begin your journey with a free, Scripture-based dream interpretation.',
    icon: (
      <>
        <path d="M12 8h24v32H12z" />
        <path d="M16 16h16M16 22h16M16 28h10" />
        <path d="M20 8v6h8V8" />
      </>
    ),
  },
  {
    title: 'Seeker Access',
    description: 'Explore symbols, numbers, and biblical meanings to deepen your understanding.',
    icon: (
      <>
        <circle cx="24" cy="16" r="6" />
        <path d="M14 36c0-6 4.5-10 10-10s10 4 10 10" />
        <path d="M30 12l4-4M34 14l-2 2" />
      </>
    ),
  },
  {
    title: 'Full Dream Report',
    description:
      'Receive a comprehensive report with Hebrew & Greek insights and practical application.',
    icon: (
      <>
        <path d="M14 10h16l4 4v24H14z" />
        <path d="M30 10v4h4" />
        <path d="M18 20h12M18 26h12M18 32h8" />
        <circle cx="32" cy="32" r="5" />
        <path d="M35 35l3 3" />
      </>
    ),
  },
]

export function FeatureCards() {
  return (
    <section
      aria-label="What Dream Realm offers"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-6 md:grid-cols-3"
    >
      {FEATURES.map((feature) => (
        <article
          key={feature.title}
          className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-6 py-8 text-center backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-gold"
        >
          <svg
            className="size-12 text-gold"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            {feature.icon}
          </svg>
          <h2 className="text-2xl font-medium text-gold">{feature.title}</h2>
          <span className="h-px w-9 bg-gold" aria-hidden="true" />
          <p className="text-[0.95rem] leading-relaxed text-muted-foreground text-pretty">
            {feature.description}
          </p>
        </article>
      ))}
    </section>
  )
}
