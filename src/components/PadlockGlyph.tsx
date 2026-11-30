import { useId } from 'react'

/**
 * Flat chrome padlock (SVG). Used by the boot sequence and as the static lock when the
 * WebGL scene is unavailable. The shackle is its own group (.padlock__shackle) so CSS can
 * spring it open. Always decorative: callers provide the text equivalent.
 */
export function PadlockGlyph({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  const chrome = `chrome-${uid}`
  const shackle = `shackle-${uid}`
  return (
    <svg
      className={className ? `padlock ${className}` : 'padlock'}
      viewBox="0 0 120 150"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={chrome} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.32" stopColor="#d9e0ea" />
          <stop offset="0.6" stopColor="#4a5363" />
          <stop offset="0.82" stopColor="#c3ccd8" />
          <stop offset="1" stopColor="#eef2f7" />
        </linearGradient>
        <linearGradient id={shackle} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d97a7" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#5b6475" />
        </linearGradient>
      </defs>
      <g className="padlock__shackle">
        <path d="M33 72 V44 a27 27 0 0 1 54 0 V72" fill="none" stroke={`url(#${shackle})`} strokeWidth="11" />
      </g>
      <rect x="12" y="66" width="96" height="76" rx="9" fill={`url(#${chrome})`} />
      <rect x="12.5" y="66.5" width="95" height="75" rx="8.5" fill="none" stroke="rgba(255,255,255,0.55)" />
      <path d="M22 76 H98" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
      <circle cx="60" cy="98" r="9" fill="#04060B" />
      <path d="M55 102 h10 l-2.5 20 h-5 z" fill="#04060B" />
    </svg>
  )
}
