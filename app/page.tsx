import { FeatureCards } from '@/components/home/feature-cards'
import { HeroDreamForm } from '@/components/home/hero-dream-form'

export default function Home() {
  return (
    <main className="flex flex-col gap-12 pb-12">
      <section className="flex flex-col items-center gap-3 px-6 pt-10 text-center md:pt-12">
        <h1 className="text-5xl font-medium tracking-wide text-gold text-balance md:text-7xl">
          Biblical Dream Interpretation
        </h1>
        <p className="mb-6 text-lg text-muted-foreground text-pretty">
          Hebrew &amp; Greek word-based insights grounded in Scripture
        </p>
        <HeroDreamForm />
      </section>

      <FeatureCards />

      <section id="about" className="mx-auto flex max-w-3xl flex-col gap-2 px-6 text-center">
        <h2 className="text-lg text-gold">Disclaimer</h2>
        <p className="leading-relaxed text-muted-foreground text-pretty">
          Be in continual prayer about the dream before taking action. The purpose of this website
          is to give biblical references using AI for interpretation. Test everything against
          Scripture.
        </p>
      </section>
    </main>
  )
}
