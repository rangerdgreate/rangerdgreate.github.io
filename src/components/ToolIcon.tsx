import {
  siBurpsuite,
  siFlask,
  siGoogleappsscript,
  siKalilinux,
  siMongodb,
  siNodedotjs,
  siPython,
  siReact,
} from 'simple-icons'
import type { ToolIconId } from '../data/profile'

// Brand marks from Simple Icons (CC0), drawn in the current text colour.
const ICONS: Record<ToolIconId, { path: string }> = {
  python: siPython,
  flask: siFlask,
  react: siReact,
  node: siNodedotjs,
  mongodb: siMongodb,
  appsscript: siGoogleappsscript,
  kali: siKalilinux,
  burp: siBurpsuite,
}

export function ToolIcon({ id }: { id: ToolIconId }) {
  return (
    <svg className="tool-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={ICONS[id].path} />
    </svg>
  )
}
