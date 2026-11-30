import { useState } from 'react'
import type { FormEvent } from 'react'
import { detectAttack } from '../features/hackDetect'

type Result = { text: string; verdict: 'blocked' | 'clean' | 'empty' } | null

/**
 * Safe practice form: checks the input against classic injection patterns in the browser.
 * There's no action URL and the CSP forbids form submissions, so nothing is ever sent.
 */
export function HackThis() {
  const [result, setResult] = useState<Result>(null)

  const test = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('username') ?? '')
    if (!value.trim()) {
      setResult({ text: 'Type something to test first.', verdict: 'empty' })
      return
    }
    const verdict = detectAttack(value)
    setResult(
      verdict.blocked
        ? { text: `⛔ BLOCKED · ${verdict.reason}`, verdict: 'blocked' }
        : { text: '✓ Clean input · accepted', verdict: 'clean' },
    )
  }

  return (
    <>
      <form className="hack-form" noValidate onSubmit={test}>
        <label className="hack-form__field">
          <span className="mono">username</span>
          <input name="username" type="text" autoComplete="off" spellCheck={false} />
        </label>
        <button type="submit" className="btn btn--solid">
          Test input
        </button>
      </form>
      <p className="hack-result mono" role="status" aria-live="polite" data-verdict={result?.verdict}>
        {result?.text}
      </p>
      <p className="hack-hint">
        Try <code>&apos; OR 1=1--</code>, <code>&lt;script&gt;</code> or <code>javascript:alert(1)</code>.
      </p>
    </>
  )
}
