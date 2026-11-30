import { profile } from '../data/profile'

/** A real download once the PDF exists (checked at build time), otherwise prints the on-page summary. */
export function ResumeButton() {
  if (__RESUME_AVAILABLE__)
    return (
      <a className="btn btn--solid resume-button" href={profile.resumeUrl} download>
        Resume<span aria-hidden="true"> ↓</span>
        <span className="sr-only"> (PDF)</span>
      </a>
    )
  return (
    <button type="button" className="btn btn--solid resume-button" onClick={() => window.print()}>
      Resume<span aria-hidden="true"> ↓</span>
      <span className="sr-only"> (print summary)</span>
    </button>
  )
}
