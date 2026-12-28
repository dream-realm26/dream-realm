import Link from 'next/link'

const NAV_LINKS = [
  { href: '/interpret', label: 'Interpret' },
  { href: '/#about', label: 'About' },
]

function LogoMark() {
  return (
    <svg className="size-10" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M24 4C18 10 14 16 14 22c0 6 4 10 10 10s10-4 10-10c0-6-4-12-10-18z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M24 14v8M20 18h8" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="24" cy="32" r="2" fill="currentColor" />
      <path d="M16 38c2-2 6-3 8-3s6 1 8 3" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function SiteHeader() {
  return (
    <header className="relative z-10 flex flex-col items-center gap-4 px-4 py-4 md:flex-row md:justify-between md:px-12 md:py-5">
      <Link href="/" className="flex items-center gap-3 text-gold">
        <LogoMark />
        <span className="flex flex-col">
          <span className="text-2xl font-medium leading-tight tracking-wide">Dream Realm</span>
          <span className="text-[0.65rem] tracking-[0.2em] text-gold-light">
            BIBLICAL DREAM INTERPRETATION
          </span>
        </span>
      </Link>

      <nav aria-label="Main" className="flex flex-wrap items-center justify-center gap-5 md:gap-8">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-[0.95rem] tracking-wide text-foreground transition-colors hover:text-gold"
          >
            {link.label}
          </Link>
        ))}
        <Link
          href="/interpret"
          className="rounded-md border border-gold px-5 py-2 text-sm text-gold transition-colors hover:bg-gold hover:text-gold-foreground"
        >
          Get Started
        </Link>
      </nav>
    </header>
  )
}
