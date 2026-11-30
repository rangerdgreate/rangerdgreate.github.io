import { useEffect, useRef, useState } from 'react'
import { Decrypt } from '../components/Decrypt'
import { XrayNote } from '../components/XrayNote'
import { RichText } from '../components/RichText'
import { profile } from '../data/profile'
import './contact.css'

// Stand-in signature stroke. Replace with a traced SVG of the real signature (see README).
const SIGNATURE_PATH =
  'M14 62 C22 30 40 16 46 30 C52 44 30 66 24 58 C40 48 58 40 64 56 C68 66 76 50 86 52 C94 54 96 64 106 58 ' +
  'C114 52 118 44 126 54 C132 62 140 50 150 48 C160 46 162 66 172 58 C182 50 188 58 198 54 C206 51 214 46 222 50 ' +
  'M34 80 C96 72 170 68 246 60'

/** profile.linkedin stays "[LinkedIn URL]" (shown as a placeholder) until a real profile URL is set. */
const LINKEDIN_URL = /^https:\/\/(?:www\.)?linkedin\.com\/in\/[\w-]+\/?$/

const ORBIT_QUERY = '(min-width: 900px) and (prefers-reduced-motion: no-preference)'
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

/** A small glowing packet leaves the email chip after a copy: "sent". Transform/opacity only. */
const sendPacket = (from: HTMLElement, container: HTMLElement) => {
  const start = from.getBoundingClientRect()
  const box = container.getBoundingClientRect()
  const packet = document.createElement('span')
  packet.className = 'packet'
  packet.setAttribute('aria-hidden', 'true')
  container.append(packet)
  packet.style.left = `${start.left - box.left + start.width / 2}px`
  packet.style.top = `${start.top - box.top + start.height / 2}px`
  const still = window.matchMedia(REDUCED_QUERY).matches
  const animation = packet.animate(
    still
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
          { transform: 'translate(40px, -140px) scale(0.8)', opacity: 1, offset: 0.55 },
          { transform: 'translate(160px, -320px) scale(0.3)', opacity: 0 },
        ],
    { duration: still ? 600 : 1100, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' },
  )
  animation.finished.then(() => packet.remove(), () => packet.remove())
}

export function Contact() {
  const [status, setStatus] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const inner = useRef<HTMLDivElement>(null)
  const chips = useRef<HTMLUListElement>(null)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Chips orbit slowly on wide screens with motion allowed; hover or focus pauses them (CSS).
  useEffect(() => {
    const list = chips.current
    if (!list) return
    const media = window.matchMedia(ORBIT_QUERY)
    const update = () => {
      if (media.matches) list.dataset.orbit = 'on'
      else delete list.dataset.orbit
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const copyEmail = async (button: HTMLElement) => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setStatus('Email copied')
      if (inner.current) sendPacket(button, inner.current)
    } catch {
      setStatus('Could not copy. Select the email address to copy it.')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus(''), 5000)
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <XrayNote>headers · Content-Security-Policy (meta, hashed inline script) · Referrer-Policy no-referrer · /.well-known/security.txt</XrayNote>
      <div ref={inner} className="wrap contact__inner">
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
        <div className="contact__orbit">
          <ul ref={chips} className="chips" aria-label="Contact options">
            <li className="chips__item chips__item--1">
              <button type="button" className="chip" onClick={(event) => copyEmail(event.currentTarget)}>
                <span className="sr-only">Copy </span>
                <span className="chip__kind mono">email</span> {profile.email}
              </button>
            </li>
            <li className="chips__item chips__item--2">
              <a className="chip" href={profile.github} target="_blank" rel="noopener noreferrer">
                <span className="chip__kind mono">GitHub</span> {profile.handle}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li className="chips__item chips__item--3">
              {LINKEDIN_URL.test(profile.linkedin) ? (
                <a className="chip" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  <span className="chip__kind mono">LinkedIn</span> {profile.shortName}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <span className="chip chip--placeholder">
                  <span className="chip__kind mono">LinkedIn</span> <RichText text={profile.linkedin} />
                </span>
              )}
            </li>
          </ul>
        </div>
        <p className="copy-status mono" role="status">
          {status}
        </p>
        <p className="contact__mailto">
          <a href={`mailto:${profile.email}`}>or open your mail app</a>
        </p>
        <svg className="signature" viewBox="0 0 260 96" aria-hidden="true" focusable="false">
          <path d={SIGNATURE_PATH} pathLength={1} />
        </svg>
      </div>
    </section>
  )
}
