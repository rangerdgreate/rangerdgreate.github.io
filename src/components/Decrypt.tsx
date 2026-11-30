type DecryptProps = {
  as: 'h1' | 'h2' | 'h3'
  text: string
  id?: string
  className?: string
}

/**
 * Heading whose real text always stays in the DOM. The decrypt effect (Phase 6) fills the
 * aria-hidden .decrypt__fx layer for at most 600 ms while hiding .decrypt__real visually,
 * so screen readers and textContent always see the real words.
 */
export function Decrypt({ as: Tag, text, id, className }: DecryptProps) {
  return (
    <Tag id={id} className={className ? `decrypt ${className}` : 'decrypt'} data-decrypt="">
      <span className="decrypt__real">{text}</span>
      <span className="decrypt__fx" aria-hidden="true" />
    </Tag>
  )
}
