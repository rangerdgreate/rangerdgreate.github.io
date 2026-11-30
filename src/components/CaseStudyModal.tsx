import { useCallback, useEffect, useRef, useState } from 'react'
import { getProject, isProjectId } from '../data/projects'
import type { ProjectId } from '../data/projects'
import { CaseStudy } from './CaseStudy'
import './case-modal.css'

const CASE_PATH = /^\/work\/([a-z]+)\/?$/
export const MODAL_OPEN_EVENT = 'rw:modal-open'
export const MODAL_CLOSE_EVENT = 'rw:modal-close'

type CaseState = { rwCase?: ProjectId } | null

let openHandler: ((id: ProjectId) => void) | null = null

/** Opens a case study in place on the home page, or navigates to its page elsewhere. */
export const openCaseStudy = (id: ProjectId) => {
  if (openHandler) openHandler(id)
  else window.location.assign(`/work/${id}/`)
}

const caseFromState = (): ProjectId | null => {
  const id = (window.history.state as CaseState)?.rwCase
  return id && isProjectId(id) ? id : null
}

/** A plain left click on a link this page can handle itself (not a new tab, download, etc.). */
const ownClick = (event: MouseEvent): HTMLAnchorElement | null => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return null
  const link = event.target instanceof Element ? event.target.closest('a') : null
  if (!link || link.target || link.hasAttribute('download') || link.origin !== window.location.origin) return null
  return link
}

/**
 * Case studies on the home page open in place: the card flies toward the viewer, the study
 * opens in a modal dialog, and the URL becomes /work/<id>/ (a real, pre-rendered page that
 * also works on its own). Esc, the close button, "Back to work" and the browser's Back button
 * all close it and return focus to the link that opened it.
 */
export function CaseStudyModal() {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const flying = useRef<HTMLElement | null>(null)
  /** Whether the open-side effects (scroll lock, events) are applied, independent of dialog.open. */
  const shown = useRef(false)
  const [id, setId] = useState<ProjectId | null>(null)

  const requestClose = useCallback(() => {
    if (caseFromState()) window.history.back()
    else setId(null)
  }, [])

  // Intercept links to case studies (and "Back to work" inside the modal).
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = ownClick(event)
      if (!link) return
      const isOpen = Boolean(dialog.current?.open)
      if (isOpen && link.pathname === '/' && link.hash === '#work') {
        event.preventDefault()
        requestClose()
        return
      }
      const match = link.pathname.match(CASE_PATH)
      if (!match || !isProjectId(match[1]!)) return
      event.preventDefault()
      const next = match[1]
      if (isOpen) {
        window.history.replaceState({ rwCase: next } satisfies CaseState, '', `/work/${next}/`)
      } else {
        opener.current = link
        flying.current = link.closest<HTMLElement>('.project-card, .poster, .lab__item') ?? link
        flying.current.dataset.flying = 'true'
        window.history.pushState({ rwCase: next } satisfies CaseState, '', `/work/${next}/`)
      }
      setId(next)
    }
    const onPopState = () => setId(caseFromState())
    openHandler = (next) => {
      if (dialog.current?.open) return
      opener.current = document.getElementById('main')
      window.history.pushState({ rwCase: next } satisfies CaseState, '', `/work/${next}/`)
      setId(next)
    }
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPopState)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPopState)
      openHandler = null
    }
  }, [requestClose])

  // Open / close the dialog to match the current case.
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (id) {
      if (!element.open) element.showModal()
      if (!shown.current) {
        shown.current = true
        document.documentElement.classList.add('modal-open')
        window.dispatchEvent(new Event(MODAL_OPEN_EVENT))
      }
      element.scrollTop = 0
      closeButton.current?.focus()
      return
    }
    if (!shown.current) return
    shown.current = false
    if (element.open) element.close()
    document.documentElement.classList.remove('modal-open')
    window.dispatchEvent(new Event(MODAL_CLOSE_EVENT))
    if (flying.current) delete flying.current.dataset.flying
    flying.current = null
    const returnTo = opener.current
    opener.current = null
    // A frame later: closing through history (Esc, Back) finishes its traversal after popstate
    // and blurs whatever is focused at that moment.
    window.requestAnimationFrame(() => {
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true })
      else document.getElementById('main')?.focus({ preventScroll: true })
    })
  }, [id])

  const project = id ? getProject(id) : undefined
  return (
    <dialog
      ref={dialog}
      className="case-modal"
      aria-labelledby={project ? `case-${project.id}-title` : undefined}
      data-lenis-prevent=""
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
      // The browser can close a modal dialog itself (e.g. a repeated Esc it won't let us cancel).
      onClose={() => {
        if (shown.current) requestClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      {project && (
        <div className="case-modal__panel">
          <button ref={closeButton} type="button" className="case-modal__close" onClick={requestClose}>
            <span aria-hidden="true">✕</span>
            <span className="sr-only">Close case study</span>
          </button>
          <CaseStudy key={project.id} project={project} level={2} />
        </div>
      )}
    </dialog>
  )
}
