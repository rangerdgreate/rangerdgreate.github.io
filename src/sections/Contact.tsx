import { useEffect, useRef, useState } from 'react'
import { Decrypt } from '../components/Decrypt'
import { Placeholder } from '../components/RichText'
import { profile } from '../data/profile'
import './contact.css'

// Stand-in signature stroke. Replace with a traced SVG of the real signature (see README).
const SIGNATURE_PATH =
  'M14 62 C22 30 40 16 46 30 C52 44 30 66 24 58 C40 48 58 40 64 56 C68 66 76 50 86 52 C94 54 96 64 106 58 ' +
  'C114 52 118 44 126 54 C132 62 140 50 150 48 C160 46 162 66 172 58 C182 50 188 58 198 54 C206 51 214 46 222 50 ' +
  'M34 80 C96 72 170 68 246 60'

export function Contact() {
  const [status, setStatus] = useState('')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setStatus('Email copied')
    } catch {
      setStatus('Could not copy. Select the email address to copy it.')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus(''), 5000)
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="wrap contact__inner">
        <p className="marker contact__marker">
          <span className="roman" aria-hidden="true">
            V
          </span>
          <span>
            <span aria-hidden="true">· </span>Contact
          </span>
        </p>
        <Decrypt as="h2" id="contact-title" className="contact__title chrome-text" text="Let’s Collaborate." />
        <p className="lede contact__lede">
          Questions about my work, or an idea to build together? Email is the fastest way to reach me.
        </p>
        <ul className="chips" aria-label="Contact options">
          <li className="chips__item">
            <a className="chip" href={`mailto:${profile.email}`}>
              <span className="chip__kind mono">email</span>
              {profile.email}
            </a>
            <button type="button" className="chip chip--action" onClick={copyEmail}>
              Copy email address
            </button>
          </li>
          <li className="chips__item">
            <a className="chip" href={profile.github} target="_blank" rel="noopener noreferrer">
              <span className="chip__kind mono">GitHub</span>
              {profile.handle}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li className="chips__item">
            <span className="chip chip--placeholder">
              <span className="chip__kind mono">LinkedIn</span>
              <Placeholder>LinkedIn URL</Placeholder>
            </span>
          </li>
        </ul>
        <p className="copy-status mono" role="status">
          {status}
        </p>
        <svg className="signature" viewBox="0 0 260 96" aria-hidden="true" focusable="false">
          <path d={SIGNATURE_PATH} pathLength={1} />
        </svg>
      </div>
    </section>
  )
}
