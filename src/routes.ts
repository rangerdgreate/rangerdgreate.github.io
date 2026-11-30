import { getProject, isProjectId, projects } from './data/projects'
import type { ProjectId } from './data/projects'

export type Route = { kind: 'home' } | { kind: 'case'; id: ProjectId } | { kind: 'notfound' }

export const SITE_URL = 'https://rangerdgreate.github.io'

export const routeFromPath = (pathname: string): Route => {
  if (pathname === '/' || pathname === '/index.html') return { kind: 'home' }
  const match = pathname.match(/^\/work\/([a-z]+)\/?(?:index\.html)?$/)
  if (match && isProjectId(match[1]!)) return { kind: 'case', id: match[1] }
  return { kind: 'notfound' }
}

/** Every path written to dist/ at build time. GitHub Pages serves /404.html for unknown URLs. */
export const prerenderPaths: string[] = ['/', ...projects.map((project) => `/work/${project.id}/`), '/404.html']

export type Head = { title: string; description: string; canonical: string }

export const headFor = (route: Route): Head => {
  if (route.kind === 'case') {
    const project = getProject(route.id)!
    return {
      title: `${project.name} case study · Ranger Wagayen`,
      description: project.summary,
      canonical: `${SITE_URL}/work/${project.id}/`,
    }
  }
  if (route.kind === 'notfound')
    return {
      title: 'Access denied · Ranger Wagayen',
      description: 'This path is not part of the portfolio.',
      canonical: `${SITE_URL}/`,
    }
  return {
    title: 'Ranger Wagayen · Computer Security student',
    description:
      'Ranger Wagayen, 4th-year BS Information Technology student majoring in Computer Security at PHINMA Araullo University. I build web systems, then attack them before anyone else can.',
    canonical: `${SITE_URL}/`,
  }
}
