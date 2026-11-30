import { Fragment } from 'react'

/** Renders "[placeholder]" segments as visible, styled placeholders the owner fills in later. */
export function Placeholder({ children }: { children: string }) {
  return <span className="ph">[{children}]</span>
}

const PLACEHOLDER = /(\[[^\]]+\])/

export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(PLACEHOLDER).map((part, index) =>
        PLACEHOLDER.test(part) ? (
          <Placeholder key={index}>{part.slice(1, -1)}</Placeholder>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  )
}
