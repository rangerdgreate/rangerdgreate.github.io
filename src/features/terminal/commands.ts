import { profile } from '../../data/profile'
import { isProjectId, projects } from '../../data/projects'
import type { ProjectId } from '../../data/projects'
import { isFlag } from '../easterEgg'

export type Line = { text: string; tone?: 'ok' | 'error' | 'muted' | 'accent' }

export type CommandAction =
  | { kind: 'open'; id: ProjectId }
  | { kind: 'theme' }
  | { kind: 'boot' }
  | { kind: 'redteam' }
  | { kind: 'clear' }
  | { kind: 'close' }

export type CommandResult = { lines: Line[]; action?: CommandAction }

export const COMMANDS: readonly [string, string][] = [
  ['help', 'list these commands'],
  ['whoami', 'who built this site'],
  ['ls projects', 'list the projects'],
  ['open <project>', 'open a case study, e.g. open shopora'],
  ['contact', 'how to reach me'],
  ['theme', 'switch red team / blue team'],
  ['boot', 'replay the boot sequence'],
  ['flag <value>', 'submit a flag you found'],
  ['clear', 'clear the screen'],
  ['exit', 'close the terminal (or press Esc)'],
]

const pad = (text: string, width: number) => text.padEnd(width, ' ')

export const runCommand = async (raw: string): Promise<CommandResult> => {
  const [name = '', ...rest] = raw.trim().split(/\s+/)
  const argument = rest.join(' ')
  switch (name.toLowerCase()) {
    case '':
      return { lines: [] }
    case 'help':
      return { lines: COMMANDS.map(([command, about]) => ({ text: `${pad(command, 16)}${about}` })) }
    case 'whoami':
      return {
        lines: [
          { text: `${profile.name} (${profile.handle})`, tone: 'accent' },
          { text: '4th-year BS Information Technology, major in Computer Security' },
          { text: `${profile.university} · Class of ${profile.classOf} · ${profile.location}` },
          { text: 'now: OJT as QA for admin accounts + full-stack developer (Apps Script + Sheets)', tone: 'muted' },
        ],
      }
    case 'ls':
      if (argument && argument !== 'projects') return { lines: [{ text: `ls: ${argument}: no such directory`, tone: 'error' }] }
      return { lines: projects.map((project) => ({ text: `${pad(project.id, 12)}${project.category}` })) }
    case 'open': {
      const id = argument.toLowerCase()
      if (!id) return { lines: [{ text: 'usage: open <project> · try ls projects', tone: 'muted' }] }
      if (!isProjectId(id)) return { lines: [{ text: `open: ${argument}: unknown project · try ls projects`, tone: 'error' }] }
      return { lines: [{ text: `opening ${id}…`, tone: 'ok' }], action: { kind: 'open', id } }
    }
    case 'contact':
      return {
        lines: [
          { text: `${pad('email', 10)}${profile.email}` },
          { text: `${pad('github', 10)}github.com/${profile.handle}` },
          { text: `${pad('linkedin', 10)}${profile.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}` },
        ],
      }
    case 'theme':
      return { lines: [], action: { kind: 'theme' } }
    case 'boot':
      return { lines: [{ text: 'rebooting…', tone: 'ok' }], action: { kind: 'boot' } }
    case 'flag':
      if (!argument) return { lines: [{ text: 'usage: flag <value>', tone: 'muted' }] }
      if (await isFlag(argument))
        return {
          lines: [
            { text: 'flag accepted ✓', tone: 'ok' },
            { text: 'red team mode engaged for 5 seconds. Nothing gets in anyway.', tone: 'accent' },
          ],
          action: { kind: 'redteam' },
        }
      return { lines: [{ text: 'flag rejected ✗ · keep looking', tone: 'error' }] }
    case 'clear':
      return { lines: [], action: { kind: 'clear' } }
    case 'exit':
    case 'close':
      return { lines: [], action: { kind: 'close' } }
    default:
      return { lines: [{ text: `command not found: ${name} · type help`, tone: 'error' }] }
  }
}
