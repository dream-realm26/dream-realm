type Block =
  | { type: 'heading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph'; text: string }

function parseInterpretation(text: string): Block[] {
  const blocks: Block[] = []
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim()
    if (!line) continue
    if (line.startsWith('#')) {
      blocks.push({ type: 'heading', text: line.replace(/^#+\s*/, '') })
    } else if (/^[-*]\s/.test(line)) {
      const item = line.replace(/^[-*]\s+/, '')
      const last = blocks[blocks.length - 1]
      if (last?.type === 'list') last.items.push(item)
      else blocks.push({ type: 'list', items: [item] })
    } else {
      blocks.push({ type: 'paragraph', text: line })
    }
  }
  return blocks
}

function ListItem({ text }: { text: string }) {
  // Split on ": " so verse references like "Genesis 28:10-22" stay intact.
  const colon = text.search(/:\s/)
  if (colon <= 0 || colon > 60) return <>{text}</>
  return (
    <>
      <span className="font-serif text-lg text-gold">{text.slice(0, colon)}</span>
      <span className="text-muted-foreground">{' — '}</span>
      {text.slice(colon + 2).trim()}
    </>
  )
}

export function InterpretationView({ text, isStreaming }: { text: string; isStreaming: boolean }) {
  const blocks = parseInterpretation(text)

  return (
    <section
      aria-label="Dream interpretation"
      aria-busy={isStreaming}
      className="flex flex-col gap-5 border-t border-gold/30 pt-10"
    >
      {blocks.length === 0 && (
        <p className="text-center font-serif text-lg italic text-muted-foreground animate-pulse">
          Seeking understanding...
        </p>
      )}

      {blocks.map((block, i) => {
        if (block.type === 'heading') {
          return (
            <h2
              key={i}
              className="mt-4 font-serif text-sm uppercase tracking-[0.2em] text-gold first:mt-0"
            >
              {block.text}
            </h2>
          )
        }
        if (block.type === 'list') {
          return (
            <ul key={i} className="flex flex-col gap-3">
              {block.items.map((item, j) => (
                <li key={j} className="border-l border-gold/40 pl-4 font-serif text-lg leading-relaxed text-foreground/90">
                  <ListItem text={item} />
                </li>
              ))}
            </ul>
          )
        }
        return (
          <p key={i} className="font-serif text-xl leading-relaxed text-foreground/90 text-pretty">
            {block.text}
          </p>
        )
      })}

      {isStreaming && blocks.length > 0 && (
        <span aria-hidden="true" className="inline-block h-4 w-px animate-pulse bg-gold" />
      )}
    </section>
  )
}
