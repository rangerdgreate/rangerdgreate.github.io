import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { replayBoot } from '../../boot/bootState'
import { openCaseStudy } from '../../components/CaseStudyModal'
import { startRedTeam } from '../redTeam'
import { readTheme, setTheme } from '../theme'
import { isTextEntry } from '../xray'
import { runCommand } from './commands'
import type { CommandResult, Line } from './commands'
import './terminal.css'

type Entry = { id: number; prompt?: string; line?: Line }

const WELCOME: Line[] = [
  { text: 'ranger.sec terminal · type help to list commands', tone: 'accent' },
  { text: 'Esc closes. Up and Down recall earlier commands.', tone: 'muted' },
]

let nextId = 0
const entriesFrom = (lines: Line[]): Entry[] => lines.map((line) => ({ id: nextId++, line }))

// The shortcut listens from the moment this script runs, not from hydration: a ~ pressed while
// the page is still hydrating is remembered and opens the terminal as soon as it mounts.
let openTerminal: (() => void) | null = null
let pendingOpen = false
const isShortcut = (event: KeyboardEvent) =>
  (event.key === '~' || event.key === '`') &&
  !event.ctrlKey &&
  !event.metaKey &&
  !event.altKey &&
  !isTextEntry(event.target) &&
  !document.documentElement.classList.contains('modal-open')
if (typeof window !== 'undefined')
  window.addEventListener('keydown', (event) => {
    if (!isShortcut(event)) return
    event.preventDefault()
    if (openTerminal) openTerminal()
    else pendingOpen = true
  })

/**
 * Hidden terminal: press ~ (or `) anywhere that isn't a text field. A modal dialog with a
 * labelled command line and a polite log, fully usable from the keyboard.
 */
export function Terminal() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const [entries, setEntries] = useState<Entry[]>(() => entriesFrom(WELCOME))
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    openTerminal = () => {
      const element = dialog.current
      if (!element || element.open) return
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      element.showModal()
      input.current?.focus()
    }
    if (pendingOpen) {
      pendingOpen = false
      openTerminal()
    }
    return () => {
      openTerminal = null
    }
  }, [])

  const close = (restore = true) => {
    if (!restore) returnFocus.current = null
    dialog.current?.close()
  }

  const apply = (result: CommandResult) => {
    const action = result.action
    if (!action) return
    switch (action.kind) {
      case 'open':
        close(false)
        openCaseStudy(action.id)
        break
      case 'theme': {
        const next = readTheme() === 'dark' ? 'light' : 'dark'
        setTheme(next)
        setEntries((current) => [...current, ...entriesFrom([{ text: `theme: ${next === 'dark' ? 'red team (dark)' : 'blue team (light)'}`, tone: 'ok' }])])
        break
      }
      case 'boot':
        if (!document.getElementById('intro')) {
          setEntries((current) => [...current, ...entriesFrom([{ text: 'boot: the boot sequence lives on the home page', tone: 'muted' }])])
          break
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setEntries((current) => [...current, ...entriesFrom([{ text: 'boot: skipped, reduced motion is on', tone: 'muted' }])])
          break
        }
        close(false)
        replayBoot()
        break
      case 'redteam':
        startRedTeam()
        break
      case 'clear':
        setEntries([])
        break
      case 'close':
        close()
        break
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const field = input.current
    if (!field || busy) return
    const raw = field.value
    field.value = ''
    if (raw.trim()) history.current.push(raw)
    cursor.current = history.current.length
    setEntries((current) => [...current, { id: nextId++, prompt: raw }])
    setBusy(true)
    const result = await runCommand(raw)
    setBusy(false)
    setEntries((current) => [...current, ...entriesFrom(result.lines)])
    apply(result)
  }

  const recall = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    const list = history.current
    if (!list.length) return
    event.preventDefault()
    cursor.current = Math.min(list.length, Math.max(0, cursor.current + (event.key === 'ArrowUp' ? -1 : 1)))
    event.currentTarget.value = list[cursor.current] ?? ''
  }

  useEffect(() => {
    const log = dialog.current?.querySelector('.terminal__log')
    if (log) log.scrollTop = log.scrollHeight
  }, [entries])

  return (
    <dialog
      ref={dialog}
      className="terminal"
      aria-label="Terminal"
      onClose={() => {
        const target = returnFocus.current
        returnFocus.current = null
        if (target) window.requestAnimationFrame(() => target.isConnected && target.focus({ preventScroll: true }))
      }}
    >
      <div className="terminal__bar">
        <span className="terminal__title">ranger.sec · terminal</span>
        <button type="button" className="terminal__close" onClick={() => close()}>
          <span aria-hidden="true">✕</span>
          <span className="sr-only">Close terminal</span>
        </button>
      </div>
      <div className="terminal__log" role="log" aria-live="polite" aria-label="Terminal output">
        {entries.map((entry) =>
          entry.prompt !== undefined ? (
            <p key={entry.id} className="terminal__line terminal__line--prompt">
              <span aria-hidden="true">ranger@sec:~$ </span>
              {entry.prompt}
            </p>
          ) : (
            <p key={entry.id} className={`terminal__line terminal__line--${entry.line?.tone ?? 'plain'}`}>
              {entry.line?.text}
            </p>
          ),
        )}
      </div>
      <form className="terminal__form" onSubmit={submit}>
        <label className="terminal__prompt" htmlFor="terminal-command">
          <span aria-hidden="true">ranger@sec:~$</span>
          <span className="sr-only">Command</span>
        </label>
        <input
          ref={input}
          id="terminal-command"
          className="terminal__input"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="send"
          onKeyDown={recall}
        />
      </form>
    </dialog>
  )
}
