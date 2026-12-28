export function SiteFooter() {
  return (
    <footer className="flex flex-col items-center gap-2 border-t border-gold/15 px-6 py-5 text-center text-sm text-subtle md:flex-row md:justify-between md:px-10">
      <p>&copy; {new Date().getFullYear()} Dream Realm. All rights reserved.</p>
      <p className="flex items-center gap-2 text-gold-light">
        Grounded in Scripture. Led by the Spirit.
        <svg className="size-4 text-gold" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z" />
        </svg>
      </p>
    </footer>
  )
}
